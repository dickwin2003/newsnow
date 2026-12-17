interface Res {
  data: {
    word_list: {
      sentence_id: string
      word: string
      event_time: string
      hot_value: string
    }[]
  }
}

function getSetCookies(headers: Headers): string[] {
  if (typeof (headers as any).getSetCookie === "function") {
    return (headers as any).getSetCookie()
  }
  const raw = headers.get("set-cookie")
  if (!raw) return []
  // Fallback for runtimes without getSetCookie(): split combined header on `, name=`.
  return raw.split(/,\s*(?=[^;,\s]+=)/)
}

export default defineSource(async () => {
  const url = "https://www.douyin.com/aweme/v1/web/hot/search/list/?device_platform=webapp&aid=6383&channel=channel_pc_web&detail_list=1"
  const cookieRes = await $fetch.raw("https://login.douyin.com/")
  const cookie = getSetCookies(cookieRes.headers)
  const res: Res = await myFetch(url, {
    headers: {
      cookie: cookie.join("; "),
    },
  })
  return res.data.word_list.map((k) => {
    return {
      id: k.sentence_id,
      title: k.word,
      url: `https://www.douyin.com/hot/${k.sentence_id}`,
    }
  })
})
