export function prepareResumePreviewHtml(html: string, isPublic: boolean): string {
  const previewOverrideStyles =
    '<style>@media screen{body{background:#fff!important;padding:0!important;margin:0!important}.resume-root,.page-shell{max-width:100%!important;margin:0!important;box-shadow:none!important}}</style>';
  const antiCopyStyles =
    '<style>*{-webkit-user-select:none!important;-moz-user-select:none!important;-ms-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;}</style>';

  const injectIntoHead = (sourceHtml: string, styles: string) =>
    sourceHtml.includes('</head>')
      ? sourceHtml.replace('</head>', `${styles}</head>`)
      : styles + sourceHtml;

  const withPreviewOverrides = injectIntoHead(html, previewOverrideStyles);
  return isPublic ? injectIntoHead(withPreviewOverrides, antiCopyStyles) : withPreviewOverrides;
}
