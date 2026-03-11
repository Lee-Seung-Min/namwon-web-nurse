interface PostcodeResult {
  zonecode: string
  address: string
  buildingName: string
}

export const useDaumPostcode = () => {
  const { $daumPostcode } = useNuxtApp()

  const open = async (): Promise<PostcodeResult> => {
    await $daumPostcode

    return new Promise((resolve) => {
      new window.daum.Postcode({
        oncomplete(data: any) {
          resolve({
            zonecode: data.zonecode,
            address: data.address,
            buildingName: data.buildingName || ''
          })
        }
      }).open()
    })
  }

  return { open }
}
