const unwrapResponseData = (data) => {
  if (!data || Array.isArray(data) || typeof data !== 'object') {
    return data
  }

  for (const key of ['data', 'result', 'results', 'payload', 'body', 'response']) {
    if (data[key] !== undefined) {
      return unwrapResponseData(data[key])
    }
  }

  return data
}

export const getItemsFromResponse = (data, keys = []) => {
  const unwrappedData = unwrapResponseData(data)

  if (Array.isArray(unwrappedData)) {
    return unwrappedData
  }

  if (!unwrappedData || typeof unwrappedData !== 'object') {
    return []
  }

  for (const key of [...keys, 'items', 'content', 'list']) {
    if (Array.isArray(unwrappedData[key])) {
      return unwrappedData[key]
    }
  }

  return []
}

export const getObjectFromResponse = (data, keys = []) => {
  const unwrappedData = unwrapResponseData(data)

  if (!unwrappedData || Array.isArray(unwrappedData) || typeof unwrappedData !== 'object') {
    return null
  }

  for (const key of keys) {
    if (
      unwrappedData[key] &&
      !Array.isArray(unwrappedData[key]) &&
      typeof unwrappedData[key] === 'object'
    ) {
      return unwrappedData[key]
    }
  }

  return unwrappedData
}
