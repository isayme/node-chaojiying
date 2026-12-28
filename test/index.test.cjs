const { describe, it } = require('mocha')
const { expect } = require('chai')
const { createHash } = require('crypto')
const nockModule = require('nock')
const nock = nockModule.default ?? nockModule
const { uploadProcessing, reportError, getScore } = require('../dist/cjs/')

const pass2 = createHash('md5').update('test').digest('hex')

describe('Test Chaojiying With CommonJS', function () {
  afterEach(function () {
    nock.cleanAll()
  })

  it('uploadProcessing', async function () {
    nock('https://upload.chaojiying.net')
      .post('/Upload/Processing.php', {
        user: 'test',
        pass2,
        codetype: '1902',
        softid: '954721',
        len_min: 0,
        str_debug: '8f',
        file_base64: undefined,
      })
      .reply(200, { err_no: 0 })

    const res = await uploadProcessing({
      user: 'test',
      pass: 'test',
      codetype: '1902',
      softid: '954721',
      str_debug: '8f',
    })

    expect(res.err_no).eq(0)
  })

  it('reportError', async function () {
    nock('https://upload.chaojiying.net')
      .post('/Upload/ReportError.php', {
        user: 'test',
        pass2,
        id: '123456',
        softid: '954721',
      })
      .reply(200, { err_no: 0, err_str: 'OK' })

    const res = await reportError({
      user: 'test',
      pass: 'test',
      id: '123456',
      softid: '954721',
    })

    expect(res.err_no).eq(0)
  })

  it('getScore', async function () {
    nock('https://upload.chaojiying.net')
      .post('/Upload/GetScore.php', {
        user: 'test',
        pass2,
      })
      .reply(200, { err_no: 0, err_str: 'OK', tifen: 100, tifen_lock: 0 })

    const res = await getScore({
      user: 'test',
      pass2,
    })

    expect(res.err_no).eq(0)
    expect(res.tifen).eq(100)
    expect(res.tifen_lock).eq(0)
  })
})
