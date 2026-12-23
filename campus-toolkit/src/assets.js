// Browser builds stamp individual downloads. Local development uses the original paths.
export const assetUrl=path=>path+(import.meta.env?.assets?.[path]??'');
