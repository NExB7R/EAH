import type { BusinessMetrics, ComparisonData } from '@/lib/data/insights'

// ═══════════════════════════════════════════════════════════
// EAH — AI Business Advisor (Analysis Engine)
// ═══════════════════════════════════════════════════════════

export type InsightSeverity = 'critical' | 'warning' | 'info' | 'success'

export type Insight = {
  id: string
  severity: InsightSeverity
  title: string
  description: string
  action?: string
}

export type AnalysisResult = {
  score: number
  scoreLabel: string
  scoreTone: 'red' | 'orange' | 'gold' | 'teal'
  summary: string
  insights: Insight[]
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
  comparison: {
    rating: { self: number; category: number; delta: number } | null
  }
  trends: {
    viewsTrend: 'up' | 'down' | 'flat'
    ordersTrend: 'up' | 'down' | 'flat'
    ratingTrend: 'up' | 'down' | 'flat'
  }
}

export function analyzeBusiness(
  metrics: BusinessMetrics,
  comparison: ComparisonData | null,
): AnalysisResult {
  const insights: Insight[] = []
  const strengths: string[] = []
  const weaknesses: string[] = []
  const opportunities: string[] = []

  let score = 0

  // اكتمال (20) — قائمة الطعام مطلوبة للمطاعم فقط.
  let completeness = 0
  if (metrics.hasWhatsapp) completeness += 5
  if (metrics.businessType !== 'restaurant' || metrics.hasMenu) completeness += 5
  if (metrics.mediaCount >= 3) completeness += 5
  if (metrics.isVerified) completeness += 5
  score += completeness

  // التقييمات (30)
  let ratingScore = 0
  if (metrics.reviewsTotal >= 5) {
    ratingScore = Math.round((metrics.avgRating / 5) * 30)
    if (metrics.avgRating >= 4.5) ratingScore = 30
  } else if (metrics.reviewsTotal > 0) {
    ratingScore = Math.round((metrics.avgRating / 5) * 18)
  }
  score += ratingScore

  // الطلبات (25)
  let orderScore = 0
  if (metrics.ordersTotal > 0) {
    const rate = metrics.ordersConfirmed / metrics.ordersTotal
    orderScore = Math.round(rate * 25)
  }
  score += orderScore

  // سرعة الرد (15)
  let responseScore = 0
  if (metrics.avgResponseTimeMin !== null) {
    if (metrics.avgResponseTimeMin <= 5) responseScore = 15
    else if (metrics.avgResponseTimeMin <= 15) responseScore = 12
    else if (metrics.avgResponseTimeMin <= 60) responseScore = 8
    else responseScore = 4
  } else if (metrics.ordersTotal === 0) {
    responseScore = 10
  }
  score += responseScore

  // التفاعل (10)
  let eng = 0
  if (metrics.uniqueVisitors >= 20) eng += 5
  else if (metrics.uniqueVisitors >= 5) eng += 3
  if (metrics.favoritesCount + metrics.followsCount >= 5) eng += 5
  else if (metrics.favoritesCount + metrics.followsCount >= 1) eng += 2
  score += eng

  score = Math.min(score, 100)

  const { scoreLabel, scoreTone } = getScoreLabel(score)
  insights.push(...generateInsights(metrics, comparison))

  // القوة
  if (metrics.avgRating >= 4 && metrics.reviewsTotal >= 3)
    strengths.push(`تقييم ممتاز (${metrics.avgRating} ⭐ من ${metrics.reviewsTotal} تقييم)`)
  if (metrics.ordersTotal > 0) {
    const rate = Math.round((metrics.ordersConfirmed / metrics.ordersTotal) * 100)
    if (rate >= 80) strengths.push(`نسبة تأكيد الطلبات عالية (${rate}%)`)
  }
  if (metrics.avgResponseTimeMin !== null && metrics.avgResponseTimeMin <= 15)
    strengths.push(`سرعة رد ممتازة (${metrics.avgResponseTimeMin} دقيقة)`)
  if (metrics.isVerified) strengths.push('نشاط موثّق — بيعزز ثقة المستخدمين')
  if (metrics.mediaCount >= 5) strengths.push(`محتوى غني (${metrics.mediaCount} صورة)`)
  if (metrics.uniqueVisitors >= 30) strengths.push(`تفاعل جيد (${metrics.uniqueVisitors} زائر)`)

  // الضعف
  if (metrics.reviewsTotal === 0) weaknesses.push('مفيش تقييمات لسه — شجّع المستخدمين')
  else if (metrics.avgRating < 3.5 && metrics.reviewsTotal >= 3)
    weaknesses.push(`التقييم متوسط (${metrics.avgRating}) — راجع الشكاوى`)
  if (metrics.ordersTotal > 0) {
    const cancel = Math.round((metrics.ordersCancelled / metrics.ordersTotal) * 100)
    if (cancel >= 20) weaknesses.push(`نسبة إلغاء عالية (${cancel}%)`)
  }
  if (metrics.avgResponseTimeMin !== null && metrics.avgResponseTimeMin > 60)
    weaknesses.push(`سرعة الرد بطيئة (${metrics.avgResponseTimeMin} دقيقة)`)
  if (metrics.mediaCount < 3)
    weaknesses.push(`صور قليلة (${metrics.mediaCount}) — أضف صورًا واضحة للمنتجات أو المكان.`)
  if (!metrics.hasWhatsapp) weaknesses.push('استقبال الطلبات عبر واتساب غير مفعّل؛ أضف القناة لو مناسبة لطبيعة نشاطك.')
  if (metrics.uniqueVisitors < 5 && metrics.pageViews > 0)
    weaknesses.push('زيارات قليلة — انشر على السوشيال')

  // الفرص
  if (metrics.reviewsTotal > 0 && metrics.reviewsTotal < 10)
    opportunities.push('بعد تقديم خدمة فعلية، اطلب تقييمًا صادقًا من المستخدم.')
  if (metrics.businessType === 'restaurant' && !metrics.hasMenu) {
    opportunities.push('أضف قائمة الطعام بصور واضحة وأسعار محدثة.')
  }
  if (metrics.mediaCount > 0 && metrics.mediaCount < 5)
    opportunities.push('أضف صورًا حقيقية وواضحة تساعد المستخدم على فهم النشاط.')
  if (metrics.followsCount === 0) opportunities.push('شجّع المتابعة — عشان توصلكم عروضكم')

  const compRating =
    comparison && comparison.avgRating > 0
      ? {
          self: metrics.avgRating,
          category: comparison.avgRating,
          delta: Math.round((metrics.avgRating - comparison.avgRating) * 10) / 10,
        }
      : null

  const trends = calculateTrends(metrics)
  const summary = generateSummary(score, metrics, strengths.length, weaknesses.length)

  return {
    score,
    scoreLabel,
    scoreTone,
    summary,
    insights,
    strengths,
    weaknesses,
    opportunities,
    comparison: { rating: compRating },
    trends,
  }
}

function getScoreLabel(score: number): {
  scoreLabel: string
  scoreTone: 'red' | 'orange' | 'gold' | 'teal'
} {
  if (score >= 85) return { scoreLabel: 'ممتاز', scoreTone: 'teal' }
  if (score >= 70) return { scoreLabel: 'جيد جداً', scoreTone: 'gold' }
  if (score >= 50) return { scoreLabel: 'جيد', scoreTone: 'orange' }
  return { scoreLabel: 'يحتاج تحسين', scoreTone: 'red' }
}

function generateSummary(score: number, metrics: BusinessMetrics, sc: number, wc: number): string {
  if (metrics.pageViews === 0 && metrics.ordersTotal === 0 && metrics.reviewsTotal === 0) {
    return 'نشاطك جديد — ابدأ بنشر صور، تفعيل الواتساب، ودعوة المستخدمين للتفاعل.'
  }
  if (score >= 85) return `أداءك ممتاز! عندك ${sc} نقاط قوة مقابل ${wc} نقطة محتاجة تحسين. حافظ على المستوى.`
  if (score >= 70) return `أداءك جيد جداً. عندك ${sc} نقاط قوة، بس ${wc} محتاجة تحسين.`
  if (score >= 50) return `أداءك متوسط. محتاج تركّز على ${wc} نقاط أساسية.`
  return `نشاطك محتاج شغل. ${wc} نقاط محتاجة إصلاح. ابدأ من الأولويات.`
}

function generateInsights(metrics: BusinessMetrics, comparison: ComparisonData | null): Insight[] {
  const insights: Insight[] = []

  if (metrics.reviewsTotal === 0) {
    insights.push({
      id: 'no-reviews',
      severity: 'warning',
      title: 'مفيش تقييمات لسه',
      description: 'التقييمات الصادقة بتدي المستخدم فكرة عن تجربة سابقة مع النشاط.',
      action: 'بعد خدمة حقيقية، اطلب تقييمًا صادقًا من المستخدم.',
    })
  } else if (metrics.avgRating >= 4.5) {
    insights.push({
      id: 'great-rating',
      severity: 'success',
      title: `تقييم ممتاز (${metrics.avgRating} ⭐)`,
      description: 'المستخدمين راضيين — استغل ده في التسويق.',
      action: 'انشر التقييمات على السوشيال',
    })
  } else if (metrics.avgRating < 3.5) {
    insights.push({
      id: 'low-rating',
      severity: 'critical',
      title: `التقييم منخفض (${metrics.avgRating} ⭐)`,
      description: 'راجع التعليقات السلبية واعرف المشكلة.',
      action: 'اقرأ آخر 5 تعليقات سلبيين',
    })
  }

  if (metrics.ordersTotal === 0 && metrics.pageViews > 10) {
    insights.push({
      id: 'no-orders',
      severity: 'warning',
      title: 'في زيارات بدون طلبات',
      description: 'في زيارات من غير طلبات مسجلة داخل EAH خلال الفترة.',
      action: 'راجع وضوح قنوات التواصل، وأضف صورًا مناسبة لنشاطك.',
    })
  }

  if (metrics.ordersTotal > 0) {
    const cancel = (metrics.ordersCancelled / metrics.ordersTotal) * 100
    if (cancel >= 20) {
      insights.push({
        id: 'high-cancel',
        severity: 'critical',
        title: `نسبة إلغاء ${Math.round(cancel)}%`,
        description: 'كتير من الطلبات بتتلغي.',
        action: 'حسّن سرعة الرد',
      })
    }
    const comp = (metrics.ordersConfirmed / metrics.ordersTotal) * 100
    if (comp >= 80) {
      insights.push({
        id: 'high-completion',
        severity: 'success',
        title: `نسبة تأكيد ${Math.round(comp)}%`,
        description: 'معظم الطلبات تم تأكيدها أو تسليمها — ممتاز!',
      })
    }
  }

  if (metrics.avgResponseTimeMin !== null) {
    if (metrics.avgResponseTimeMin > 60) {
      insights.push({
        id: 'slow-response',
        severity: 'critical',
        title: `سرعة الرد بطيئة (${metrics.avgResponseTimeMin} دقيقة)`,
        description: 'متوسط زمن الرد على الطلبات المسجلة أعلى من ساعة؛ راجع التنبيهات وسرعة المتابعة.',
        action: 'فعّل إشعارات فورية',
      })
    } else if (metrics.avgResponseTimeMin <= 15) {
      insights.push({
        id: 'fast-response',
        severity: 'success',
        title: `رد سريع (${metrics.avgResponseTimeMin} دقيقة)`,
        description: 'سرعة ردك ممتازة.',
      })
    }
  }

  if (comparison && comparison.avgRating > 0) {
    const delta = metrics.avgRating - comparison.avgRating
    if (delta >= 0.5) {
      insights.push({
        id: 'above-category',
        severity: 'success',
        title: 'أعلى من متوسط نفس النوع',
        description: `تقييم النشاط ${metrics.avgRating} مقابل متوسط تقييم الأنشطة المنشورة من نفس النوع ${comparison.avgRating}.`,
      })
    } else if (delta <= -0.5) {
      insights.push({
        id: 'below-category',
        severity: 'warning',
        title: 'أقل من متوسط نفس النوع',
        description: `تقييم النشاط ${metrics.avgRating} مقابل متوسط تقييم الأنشطة المنشورة من نفس النوع ${comparison.avgRating}.`,
        action: 'راجع التقييمات',
      })
    }
  }

  if (!metrics.hasWhatsapp) {
    insights.push({
      id: 'no-whatsapp',
      severity: 'warning',
      title: 'الواتساب مش مفعّل',
      description: 'تفعيل استقبال الطلبات عبر واتساب قد يضيف قناة تواصل مناسبة لنشاطك.',
      action: 'فعّله من لوحة التحكم',
    })
  }

  if (metrics.mediaCount === 0) {
    insights.push({
      id: 'no-media',
      severity: 'warning',
      title: 'مفيش صور',
      description: 'صورة حقيقية وواضحة تساعد المستخدم على التعرف على المكان أو المنتجات.',
      action: 'ارفع غلاف + لوجو + 3 صور',
    })
  } else if (metrics.mediaCount < 3) {
    insights.push({
      id: 'few-media',
      severity: 'info',
      title: `صور قليلة (${metrics.mediaCount})`,
      description: 'المزيد بيزود الثقة.',
      action: 'ارفع صور إضافية',
    })
  }

  if (!metrics.isVerified) {
    insights.push({
      id: 'not-verified',
      severity: 'info',
      title: 'نشاطك مش موثّق',
      description: 'التوثيق مستقل عن الاشتراك ويعتمد على مراجعة الإدارة واستيفاء متطلباته.',
      action: 'راجع متطلبات طلب التوثيق من صفحة السمعة والتوثيق.',
    })
  }

  if (metrics.favoritesCount + metrics.followsCount === 0 && metrics.pageViews > 5) {
    insights.push({
      id: 'no-engagement',
      severity: 'info',
      title: 'مفيش متابعين',
      description: 'شجّع العملاء على الحفظ والمتابعة.',
      action: 'أضف عبارة واضحة تدعو للحفظ أو المتابعة.',
    })
  }

  return insights.sort((a, b) => {
    const order = { critical: 0, warning: 1, info: 2, success: 3 }
    return order[a.severity] - order[b.severity]
  })
}

function calculateTrends(metrics: BusinessMetrics): AnalysisResult['trends'] {
  function totalTrend(current: number, previous: number): 'up' | 'down' | 'flat' {
    if (
      !Number.isFinite(current) ||
      !Number.isFinite(previous) ||
      current < 0 ||
      previous <= 0
    ) {
      return 'flat'
    }

    const change = (current - previous) / previous
    if (change >= 0.15) return 'up'
    if (change <= -0.15) return 'down'
    return 'flat'
  }

  let ratingTrend: AnalysisResult['trends']['ratingTrend'] = 'flat'
  if (metrics.reviewsTotal >= 3 && metrics.prevPeriod.reviewsTotal >= 3) {
    const delta = metrics.avgRating - metrics.prevPeriod.avgRating
    if (delta >= 0.2) ratingTrend = 'up'
    else if (delta <= -0.2) ratingTrend = 'down'
  }

  return {
    viewsTrend: totalTrend(metrics.pageViews, metrics.prevPeriod.pageViews),
    ordersTrend: totalTrend(metrics.ordersTotal, metrics.prevPeriod.ordersTotal),
    ratingTrend,
  }
}
