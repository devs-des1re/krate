const COPY_PAGE_SCRIPT = `(function () {
  if (window.__krateCopyPage) return;
  window.__krateCopyPage = true;
  document.addEventListener("click", function (event) {
    var button = event.target.closest && event.target.closest("[data-copy-page]");
    if (!button) return;
    var status = button.querySelector("[role=status]");
    var text = fetch(button.getAttribute("data-copy-page")).then(function (res) {
      if (!res.ok) throw new Error(String(res.status));
      return res.text();
    });
    var copied = window.ClipboardItem && navigator.clipboard.write
      ? navigator.clipboard.write([new ClipboardItem({
          "text/plain": text.then(function (value) { return new Blob([value], { type: "text/plain" }); })
        })])
      : text.then(function (value) { return navigator.clipboard.writeText(value); });
    function show(state, message) {
      button.setAttribute("data-state", state);
      status.textContent = message;
      clearTimeout(button.copyTimer);
      button.copyTimer = setTimeout(function () {
        button.removeAttribute("data-state");
        status.textContent = "";
      }, 2000);
    }
    copied.then(
      function () { show("copied", "Copied"); },
      function () { show("failed", "Could not copy"); }
    );
  });
})();`;

export function CopyPage(props: { url?: string }) {
  if (!props.url) return null;
  return (
    <>
      <Head>
        <script data-krate-once="krate-copy-page">{COPY_PAGE_SCRIPT}</script>
      </Head>
      <button class="simple-copy-page" type="button" data-copy-page={props.url}>
        <Icon name="lucide:copy" width="14" height="14" />
        <span class="simple-copy-page-label">Copy page</span>
        <span role="status"></span>
      </button>
    </>
  );
}
