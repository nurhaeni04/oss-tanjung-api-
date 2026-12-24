import { setDefaultResultOrder } from "node:dns";

export function preferIpv4DnsOrder() {
  setDefaultResultOrder("ipv4first");
}
