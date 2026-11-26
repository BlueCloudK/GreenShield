export const defaultAccountFilters = { search: '', verification: 'all', role: 'all', payment: 'all', sort: 'newest' };

const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const collator = new Intl.Collator('vi', { sensitivity: 'base', numeric: true });

export function selectAdminUsers(users, filters = defaultAccountFilters) {
  const tokens = normalize(filters.search).trim().split(/\s+/).filter(Boolean);
  const result = users.filter(user => {
    const text = normalize([user.name, user.email, user.company, user.workspace_name].join(' '));
    if (!tokens.every(token => text.includes(token))) return false;
    if (filters.verification === 'verified' && !user.email_verified_at) return false;
    if (filters.verification === 'unverified' && user.email_verified_at) return false;
    if (filters.role === 'admin' && !user.isAdmin) return false;
    if (filters.role === 'user' && user.isAdmin) return false;
    if (filters.payment === 'paid' && number(user.paid_orders_count) <= 0) return false;
    if (filters.payment === 'unpaid' && number(user.paid_orders_count) > 0) return false;
    if (filters.payment === 'pending' && number(user.pending_orders_count) <= 0) return false;
    return true;
  });
  return result.sort((a, b) => {
    let comparison = 0;
    switch (filters.sort) {
      case 'name': comparison = collator.compare(a.name || '', b.name || ''); break;
      case 'email': comparison = collator.compare(a.email || '', b.email || ''); break;
      case 'scans': comparison = number(b.scan_count) - number(a.scan_count); break;
      default: {
        const aTime = Date.parse(a.created_at), bTime = Date.parse(b.created_at);
        if (!Number.isFinite(aTime) || !Number.isFinite(bTime)) comparison = Number(Number.isFinite(bTime)) - Number(Number.isFinite(aTime));
        else comparison = filters.sort === 'oldest' ? aTime - bTime : bTime - aTime;
      }
    }
    return comparison || collator.compare(String(a.id), String(b.id));
  });
}
