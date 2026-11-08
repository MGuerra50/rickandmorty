const loadedImages = new Map()

export const getLoadedImage = (uri) => loadedImages.get(uri)

export const rememberLoadedImage = (uri, attempt = 0) => {
  loadedImages.set(uri, { uri, attempt })
}

export const forgetLoadedImage = (uri) => loadedImages.delete(uri)
