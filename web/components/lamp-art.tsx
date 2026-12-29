/** رسمة المصباح السحري، بنفس ألوان المنصة */
export default function LampArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 130" className={className} aria-hidden="true">
      <path
        d="M8 40C30 44 45 66 70 64C85 50 125 50 142 62C160 72 160 92 135 100C118 108 90 108 74 98C52 90 38 66 8 40ZM145 62C185 40 200 80 150 94L148 86C182 76 176 56 148 72ZM82 55C88 40 122 40 128 55ZM90 105H120L134 121H76Z"
        fill="var(--lamp-fill, #e8c48a)"
      />
      <circle cx="105" cy="36" r="7" fill="var(--lamp-fill, #e8c48a)" />
      <path d="M62 76C90 88 125 88 154 74" fill="none" stroke="#fff7" strokeWidth="2" />
    </svg>
  )
}
