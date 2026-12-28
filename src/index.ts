import axios from 'axios'
import { createHash } from 'crypto'

// Official API endpoints. Host resolves multiple IPs automatically, so keep the domain.
const UPLOAD_BASE_URL = 'https://upload.chaojiying.net/Upload'

export interface AuthReq {
  user: string
  // Plain-text password; converted to pass2 (32-char lowercase md5) before sending.
  pass?: string
  // md5 of the password (32-char lowercase). Used when pass is not provided.
  pass2?: string
}

export interface UploadProcessingReq extends AuthReq {
  softid: string
  codetype: string
  len_min?: number
  // Extra instruction text for certain code types, e.g. the 8a/8f directives.
  str_debug?: string
  userfile?: Buffer
  // Base64 image content without the data URI prefix, e.g. 'data:image/png;base64,'.
  file_base64?: string
}

/**
 * Recommended handling: if (err_no == 0) { result = pic_str } else { message = err_str }
 */
export interface UploadProcessingResp {
  // Error code, 0 means success.
  err_no: number
  // Human-readable message.
  err_str: string
  // Image identifier, used by reportError.
  pic_id: string
  // Recognition result.
  pic_str: string
  // md5 checksum to verify the response is authentic.
  md5: string
}

export interface ReportErrorReq extends AuthReq {
  // Image identifier (pic_id) returned by uploadProcessing.
  id: string
  softid: string
}

/** Report an incorrect recognition result. Only valid within 3 minutes after upload. */
export interface ReportErrorResp {
  err_no: number
  err_str: string
}

export interface GetScoreReq extends AuthReq {}

export interface GetScoreResp {
  err_no: number
  err_str: string
  // Remaining score.
  tifen: number
  // Locked score.
  tifen_lock: number
}

function md5(v: string): string {
  return createHash('md5').update(v).digest().toString('hex')
}

// The API accepts either pass or pass2; always send the md5 form.
function resolvePass2(req: AuthReq): string {
  if (req.pass) {
    return md5(req.pass)
  }
  return req.pass2 ?? ''
}

async function post<T>(path: string, data: Record<string, unknown>): Promise<T> {
  const res = await axios.request({
    method: 'POST',
    url: `${UPLOAD_BASE_URL}/${path}`,
    data,
  })
  return res.data
}

export async function uploadProcessing(
  req: UploadProcessingReq,
): Promise<UploadProcessingResp> {
  const {
    user,
    softid,
    codetype,
    len_min = 0,
    str_debug,
    userfile,
    file_base64,
  } = req

  // Image file bytes take precedence over file_base64 and are base64-encoded for transport.
  const encodedImage = userfile ? userfile.toString('base64') : file_base64

  return post<UploadProcessingResp>('Processing.php', {
    user,
    pass2: resolvePass2(req),
    softid,
    codetype,
    len_min,
    str_debug,
    file_base64: encodedImage,
  })
}

export async function reportError(
  req: ReportErrorReq,
): Promise<ReportErrorResp> {
  const { user, id, softid } = req
  return post<ReportErrorResp>('ReportError.php', {
    user,
    pass2: resolvePass2(req),
    id,
    softid,
  })
}

export async function getScore(req: GetScoreReq): Promise<GetScoreResp> {
  const { user } = req
  return post<GetScoreResp>('GetScore.php', {
    user,
    pass2: resolvePass2(req),
  })
}
