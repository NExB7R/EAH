import { describe, expect, it } from 'vitest'
import { isOwnedCommentImageUrl } from './comment-image-ownership'

const CLOUD = 'eah-cloud'
const OWNER = '11111111-1111-4111-8111-111111111111'
const OTHER_USER = '22222222-2222-4222-8222-222222222222'

describe('isOwnedCommentImageUrl', () => {
  it('accepts a versioned image in the authenticated user comment folder', () => {
    const url = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OWNER}/comment.jpg`
    expect(isOwnedCommentImageUrl(url, OWNER, CLOUD)).toBe(true)
  })

  it('accepts safe Cloudinary transformations without changing the owner namespace', () => {
    const url = `https://res.cloudinary.com/${CLOUD}/image/upload/c_fill,w_800/v1730000000/eah/comments/${OWNER}/comment.webp`
    expect(isOwnedCommentImageUrl(url, OWNER, CLOUD)).toBe(true)
  })

  it('rejects another user comment image', () => {
    const url = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OTHER_USER}/comment.jpg`
    expect(isOwnedCommentImageUrl(url, OWNER, CLOUD)).toBe(false)
  })

  it('rejects lookalike owner prefixes without the exact path boundary', () => {
    const url = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OWNER}-other/comment.jpg`
    expect(isOwnedCommentImageUrl(url, OWNER, CLOUD)).toBe(false)
  })

  it('rejects business and avatar namespaces', () => {
    const businessUrl = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/businesses/business-1/logo.jpg`
    const avatarUrl = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/avatars/${OWNER}/avatar.jpg`
    expect(isOwnedCommentImageUrl(businessUrl, OWNER, CLOUD)).toBe(false)
    expect(isOwnedCommentImageUrl(avatarUrl, OWNER, CLOUD)).toBe(false)
  })

  it('rejects private authenticated order assets', () => {
    const url = `https://res.cloudinary.com/${CLOUD}/image/authenticated/s--abcdefgh--/v1730000000/eah/orders/order-1/attachment.jpg`
    expect(isOwnedCommentImageUrl(url, OWNER, CLOUD)).toBe(false)
  })

  it('rejects a different Cloudinary account and external HTTPS URLs', () => {
    const foreignCloud = 'https://res.cloudinary.com/other-cloud/image/upload/v1730000000/eah/comments/' + OWNER + '/comment.jpg'
    expect(isOwnedCommentImageUrl(foreignCloud, OWNER, CLOUD)).toBe(false)
    expect(isOwnedCommentImageUrl('https://example.com/comment.jpg', OWNER, CLOUD)).toBe(false)
  })

  it('rejects URLs with query strings and an empty object path', () => {
    const withQuery = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OWNER}/comment.jpg?raw=1`
    const emptyObject = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OWNER}`
    expect(isOwnedCommentImageUrl(withQuery, OWNER, CLOUD)).toBe(false)
    expect(isOwnedCommentImageUrl(emptyObject, OWNER, CLOUD)).toBe(false)
  })

  it('rejects malformed owner IDs', () => {
    const url = `https://res.cloudinary.com/${CLOUD}/image/upload/v1730000000/eah/comments/${OWNER}/comment.jpg`
    expect(isOwnedCommentImageUrl(url, '../' + OWNER, CLOUD)).toBe(false)
  })
})
