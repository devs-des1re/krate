import { auth } from "./src/auth";

export function middleware(request: Request) {
  return auth.middleware(request);
}
