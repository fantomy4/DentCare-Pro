// Add your admin email(s) here
export const ADMIN_EMAILS = ['ytfantom1@gmail.com']

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && ADMIN_EMAILS.includes(email)
}
