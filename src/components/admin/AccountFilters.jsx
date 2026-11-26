import { RotateCcw, Search } from 'lucide-react';
import { defaultAccountFilters } from '../../utils/adminUsers';

const controls = [
  ['verification', 'Xác minh email', [['all', 'Tất cả trạng thái'], ['verified', 'Đã xác minh'], ['unverified', 'Chưa xác minh']]],
  ['role', 'Quyền hệ thống', [['all', 'Tất cả quyền'], ['admin', 'Quản trị viên'], ['user', 'Người dùng']]],
  ['payment', 'Thanh toán', [['all', 'Tất cả thanh toán'], ['paid', 'Có đơn đã thanh toán'], ['unpaid', 'Chưa có đơn thanh toán'], ['pending', 'Có đơn đang chờ']]],
  ['sort', 'Sắp xếp', [['newest', 'Mới nhất'], ['oldest', 'Cũ nhất'], ['name', 'Tên A–Z'], ['email', 'Email A–Z'], ['scans', 'Nhiều scan nhất']]],
];
const fieldClass = 'focus-ring min-w-0 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs text-slate-100';

export function AccountFilters({ value, onChange }) {
  const changed = Object.keys(defaultAccountFilters).some(key => value[key] !== defaultAccountFilters[key]);
  return <div className="space-y-3 border-b border-white/10 p-4">
    <label className="relative block">
      <span className="sr-only">Tìm tài khoản</span>
      <Search size={15} className="pointer-events-none absolute left-3 top-2.5 text-slate-500" aria-hidden="true" />
      <input type="search" className={`${fieldClass} pl-9`} placeholder="Tên, email, công ty hoặc workspace" value={value.search} onChange={event => onChange({ ...value, search: event.target.value })} />
    </label>
    <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
      {controls.map(([key, label, options]) => <label className="block min-w-0" key={key}>
        <span className="mb-1.5 block text-xs font-semibold text-slate-400">{label}</span>
        <select aria-label={label} className={fieldClass} value={value[key]} onChange={event => onChange({ ...value, [key]: event.target.value })}>
          {options.map(([option, text]) => <option value={option} key={option}>{text}</option>)}
        </select>
      </label>)}
      <button className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 disabled:opacity-30" type="button" aria-label="Xóa bộ lọc" title="Xóa bộ lọc và đặt lại sắp xếp" disabled={!changed} onClick={() => onChange({ ...defaultAccountFilters })}><RotateCcw size={16} /></button>
    </div>
  </div>;
}
