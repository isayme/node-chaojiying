[![NPM Version](https://img.shields.io/npm/v/chaojiying?style=flat-square)](https://www.npmjs.com/package/chaojiying)

# 关于

Node SDK for [超级鹰](https://www.chaojiying.com/).

# 使用样例

```
import { uploadProcessing, reportError, getScore } from 'chaojiying'

async function main() {
  // 见官方文档 https://www.chaojiying.com/api-5.html
  let res = await uploadProcessing({
    user: '账号',
    pass: '密码',
    softid: '',
    codetype: '',
    file_base64: ''
  })

  // 报错返分，截止识别接口返回 pic_id 后三分钟内有效
  await reportError({
    user: '账号',
    pass: '密码',
    softid: '',
    id: res.pic_id
  })

  // 查询题分
  let score = await getScore({
    user: '账号',
    pass: '密码'
  })
}
```
