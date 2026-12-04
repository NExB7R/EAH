import { describe, expect, it } from 'vitest'
import {
  getBusinessTypeLabel,
  normalizeApprovedCustomBusinessTypes,
} from './business-type-label'

describe('getBusinessTypeLabel', () => {
  it('uses the built-in "other" label before custom-type approval', () => {
    expect(
      getBusinessTypeLabel({
        business_type: 'misc',
        custom_business_type: 'مغسلة ملابس',
        business_type_status: 'pending',
      }),
    ).toBe('أخرى')

    expect(
      getBusinessTypeLabel({
        business_type: 'misc',
        custom_business_type: 'مغسلة ملابس',
        business_type_status: 'rejected',
      }),
    ).toBe('أخرى')
  })

  it('uses the custom label only after admin approval', () => {
    expect(
      getBusinessTypeLabel({
        business_type: 'misc',
        custom_business_type: '  مغسلة ملابس  ',
        business_type_status: 'approved',
      }),
    ).toBe('مغسلة ملابس')
  })

  it('uses built-in labels and falls back safely for unknown categories', () => {
    expect(getBusinessTypeLabel({ business_type: 'pharmacy' })).toBe('صيدلية')
    expect(getBusinessTypeLabel({ business_type: 'future-type' })).toBe('أخرى')
    expect(
      getBusinessTypeLabel({
        business_type: 'misc',
        custom_business_type: '   ',
        business_type_status: 'approved',
      }),
    ).toBe('أخرى')
  })
})

describe('normalizeApprovedCustomBusinessTypes', () => {
  it('trims labels, ignores blanks, deduplicates, and sorts Arabic categories', () => {
    expect(
      normalizeApprovedCustomBusinessTypes([
        ' مغسلة ملابس ',
        'مطاعم',
        'مغسلة   ملابس',
        '',
        null,
        '  ',
        'مركز صيانة',
      ]),
    ).toEqual([
      { key: 'مركز صيانة', label: 'مركز صيانة', value: 'مركز صيانة' },
      { key: 'مطاعم', label: 'مطاعم', value: 'مطاعم' },
      { key: 'مغسلة ملابس', label: 'مغسلة ملابس', value: ' مغسلة ملابس ' },
    ])
  })
})
