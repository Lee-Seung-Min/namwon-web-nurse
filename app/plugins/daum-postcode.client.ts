export default defineNuxtPlugin(() => {
  const loadPromise = new Promise<void>((resolve, reject) => {
    if (window.daum?.Postcode) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Daum Postcode 스크립트 로드 실패'))
    document.head.appendChild(script)
  })

  return {
    provide: {
      daumPostcode: loadPromise
    }
  }
})
