/** Origins an app adds to the shared Content-Security-Policy base. */
export interface CspSources {
  /** Extra script-src origins, after 'self' and before 'unsafe-inline'. */
  script?: string[];
  /** worker-src origins after 'self'; omit to leave the directive out. */
  worker?: string[];
  /** frame-src origins; omit to leave the directive out. */
  frame?: string[];
  /** Extra connect-src origins, after 'self'. */
  connect?: string[];
  /** Extra form-action targets, after 'self'. */
  formAction?: string[];
}

export declare function contentSecurityPolicy(sources?: CspSources): string;
export declare function securityHeaders(
  sources?: CspSources,
): { key: string; value: string }[];
