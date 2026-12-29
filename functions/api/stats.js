export function onRequestGet() {
  return Response.json({site:'Café Bénin',version:'v138',terms:310,chapters:10,tools:13,pages:89,schemas:26,varietes:12,communes:77,note:'Static editorial counters only; no visit statistics, no personal data.'},{headers:{'Cache-Control':'public, max-age=3600','Content-Type':'application/json; charset=utf-8'}});
}
