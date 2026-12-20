// Small previews for the bundled original property photographs.
export function photoPreview(url: string) {
  const match = /^\/media\/(photo-\d{2}\.jpeg)$/.exec(url)
  return match ? '/media/thumbs/' + match[1] : url
}
