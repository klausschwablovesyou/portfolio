/** True if the client reached the proxy over HTTPS. With chained proxies the first value is the client's. */
export function servedOverHttps(forwardedProto: string | null | undefined): boolean {
  return forwardedProto?.split(',')[0].trim().toLowerCase() === 'https';
}
