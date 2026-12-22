//! `<Icon>` in server bundles: the SVGs of the names a module mentions are
//! registered with the server renderer when the module loads.
//!
//! A page rendered per request picks its icons while it renders, when no
//! build can fetch them. The names are found as the client compiler finds
//! them, plus those passed on to a component: the `name` of an `<Icon>`,
//! an `icon` attribute and an `icon` property.

use std::collections::BTreeMap;

use krate_diag::Diagnostic;
use oxc_ast::ast::{
    Expression, JSXAttribute, JSXAttributeItem, JSXAttributeName, JSXAttributeValue,
    JSXElementName, JSXOpeningElement, ObjectProperty,
};
use oxc_ast_visit::{Visit, walk};

use crate::app::PageHooks;

#[derive(Default)]
struct Names {
    /// Each name, with the offset of an `<Icon>` that uses it itself.
    found: BTreeMap<String, Option<u32>>,
}

impl Names {
    fn collect(&mut self, e: &Expression<'_>, icon: bool) {
        match e.without_parentheses() {
            Expression::StringLiteral(s) => {
                if let Some(name) = s.value.as_str() {
                    self.add(name, icon.then_some(s.span.start));
                }
            }
            Expression::ConditionalExpression(c) => {
                self.collect(&c.consequent, icon);
                self.collect(&c.alternate, icon);
            }
            Expression::LogicalExpression(l) => {
                self.collect(&l.left, icon);
                self.collect(&l.right, icon);
            }
            _ => {}
        }
    }

    fn add(&mut self, name: &str, at: Option<u32>) {
        let slot = self.found.entry(name.to_owned()).or_default();
        *slot = slot.or(at);
    }

    fn attribute(&mut self, a: &JSXAttribute<'_>, icon: bool) {
        match &a.value {
            Some(JSXAttributeValue::StringLiteral(s)) => {
                if let Some(name) = s.value.as_str() {
                    self.add(name, icon.then_some(s.span.start));
                }
            }
            Some(JSXAttributeValue::ExpressionContainer(c)) => {
                if let Some(e) = c.expression.as_expression() {
                    self.collect(e, icon);
                }
            }
            _ => {}
        }
    }
}

impl<'a> Visit<'a> for Names {
    fn visit_jsx_opening_element(&mut self, el: &JSXOpeningElement<'a>) {
        let icon = matches!(&el.name, JSXElementName::IdentifierReference(id) if id.name == "Icon");
        for item in &el.attributes {
            if let JSXAttributeItem::Attribute(a) = item
                && let JSXAttributeName::Identifier(id) = &a.name
                && ((icon && id.name == "name") || (!icon && id.name == "icon"))
            {
                self.attribute(a, icon);
            }
        }
        walk::walk_jsx_opening_element(self, el);
    }

    fn visit_object_property(&mut self, p: &ObjectProperty<'a>) {
        if p.key.static_name().is_some_and(|n| n == "icon") {
            self.collect(&p.value, false);
        }
        walk::walk_object_property(self, p);
    }
}

/// The statement that registers the icons `source` mentions, for the
/// module's first line. With `strict` an `<Icon>` whose name cannot be
/// resolved fails the build, as on a static page; other names may not be
/// icons at all.
pub(crate) fn registration(
    path: &str,
    source: &str,
    hooks: &dyn PageHooks,
    strict: bool,
) -> Result<Option<String>, Vec<Diagnostic>> {
    if !source.contains("<Icon") && !source.contains("icon") {
        return Ok(None);
    }
    let alloc = oxc_allocator::Allocator::default();
    let ret = oxc_parser::Parser::new(&alloc, source, crate::islands::source_type(path)).parse();
    if ret.diagnostics.has_errors() {
        return Ok(None);
    }
    let mut names = Names::default();
    names.visit_program(&ret.program);
    let mut icons = serde_json::Map::new();
    let mut errors = Vec::new();
    for (name, at) in names.found {
        match (hooks.client_icon(&name), at) {
            (Some(icon), _) => {
                icons.insert(name, icon);
            }
            (None, Some(at)) if strict => {
                let (line, col) =
                    krate_frontend::astdoc::LineIndex::new(source).line_col(at as usize);
                errors.push(
                    Diagnostic::error(format!("<Icon name={name:?}> could not be resolved"))
                        .with_code("KR8840")
                        .with_span(path, line as u32, col as u32)
                        .with_hint("add icons/<name>.svg for a local icon, or check the set:name (such as lucide:home) and access to api.iconify.design; fetched icons are cached under .krate/cache/icons"),
                );
            }
            // The server's warning can say the download failed.
            _ if name.contains(':') => {
                icons.insert(name, serde_json::Value::Null);
            }
            _ => {}
        }
    }
    if !errors.is_empty() {
        return Err(errors);
    }
    Ok((!icons.is_empty()).then(|| {
        format!(
            "import {{ registerIcons as __krateRegisterIcons }} from \"@krate/runtime/server\";__krateRegisterIcons({});",
            serde_json::Value::Object(icons)
        )
    }))
}
