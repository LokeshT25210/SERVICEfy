import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, ShieldAlert, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function AdminDashboardPage() {
  const {
    providers,
    categories,
    bookings,
    complaints,
    toggleProviderVerify,
    resolveComplaint,
    addCategory,
  } = useApp();

  const [tab, setTab] = useState('providers');
  const [newCatName, setNewCatName] = useState('');
  const [adminUsers, setAdminUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [actionError, setActionError] = useState('');

  const loadAdminData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/analytics'),
      ]);
      setAdminUsers(usersRes.data || []);
      setAnalytics(statsRes.data || null);
    } catch {
      // handled silently if offline
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleUser = async (userId) => {
    setActionError('');
    try {
      await api.patch(`/admin/users/${userId}/toggle-status`);
      await loadAdminData();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not update account status.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setActionError('');
    try {
      await addCategory({
        id: newCatName.toLowerCase().replace(/\s+/g, '-'),
        name: newCatName.trim(),
        icon: 'Wrench',
        description: `Verified ${newCatName.trim()} professionals in your city.`,
        providersCount: 0,
      });
      setNewCatName('');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not add category.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <span className="px-3 py-1 rounded-full bg-[#E31E24] text-white text-xs font-bold">
          Admin Control Console
        </span>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#252525] mt-2">
          SERVIFY Operations &amp; Analytics
        </h1>
        <p className="text-xs text-[#252525]/70 mt-1">
          Verify professionals, suspend suspicious users, monitor city bookings, and resolve complaints.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Customers',
            value: analytics?.totalCustomers ?? adminUsers.filter((u) => u.role === 'ROLE_CUSTOMER').length,
            icon: Users,
          },
          {
            label: 'Service Providers',
            value: analytics?.totalProviders ?? providers.length,
            icon: ShieldCheck,
          },
          {
            label: 'Total Bookings',
            value: analytics?.totalBookings ?? bookings.length,
            icon: CheckCircle2,
          },
          {
            label: 'Open Complaints',
            value: analytics?.openComplaints ?? complaints.filter((c) => c.status !== 'RESOLVED').length,
            icon: ShieldAlert,
          },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass-panel rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#252525]/65">{k.label}</p>
                <p className="font-display font-extrabold text-2xl text-[#252525] mt-1">{k.value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#E31E24]/10 flex items-center justify-center text-[#E31E24]">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {actionError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#E31E24]">
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'providers', label: 'Manage & Verify Providers' },
          { id: 'users', label: `Accounts (${adminUsers.length})` },
          { id: 'bookings', label: `Bookings Monitor (${bookings.length})` },
          { id: 'complaints', label: 'Complaints Queue' },
          { id: 'categories', label: 'Service Categories' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
              tab === t.id ? 'bg-[#E31E24] text-white' : 'bg-white text-[#252525]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'providers' && (
        <div className="glass-panel rounded-3xl p-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[#252525]/60">
                <th className="py-2.5">Provider</th>
                <th className="py-2.5">Category</th>
                <th className="py-2.5">City</th>
                <th className="py-2.5">Rate</th>
                <th className="py-2.5">Verification</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {providers.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-bold text-[#252525]">{p.name}</td>
                  <td className="py-3">{p.category}</td>
                  <td className="py-3">{p.city}</td>
                  <td className="py-3">₹{p.hourlyRate}/hr</td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        p.verified
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {p.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleProviderVerify(p.id)}
                      className="px-3 py-1 rounded-full border border-[#E5E5E5] bg-white hover:border-[#E31E24] font-bold cursor-pointer"
                    >
                      {p.verified ? 'Revoke' : 'Verify Pro'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="glass-panel rounded-3xl p-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[#252525]/60">
                <th className="py-2.5">Name</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
                <th className="py-2.5">City</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {adminUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 font-bold text-[#252525]">{u.name}</td>
                  <td className="py-3">{u.email}</td>
                  <td className="py-3 font-semibold">{u.role.replace('ROLE_', '')}</td>
                  <td className="py-3">{u.city}</td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role !== 'ROLE_ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleToggleUser(u.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#E5E5E5] bg-white hover:border-[#E31E24] font-bold cursor-pointer"
                      >
                        {u.active ? (
                          <>
                            <UserX className="w-3.5 h-3.5 text-[#E31E24]" /> Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Activate
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="glass-panel rounded-3xl p-6 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[#252525]/60">
                <th className="py-2.5">Code</th>
                <th className="py-2.5">Service</th>
                <th className="py-2.5">Customer</th>
                <th className="py-2.5">Provider</th>
                <th className="py-2.5">Schedule</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-bold text-[#E31E24]">{b.id}</td>
                  <td className="py-3 font-semibold text-[#252525]">{b.serviceTitle}</td>
                  <td className="py-3">{b.customerName}</td>
                  <td className="py-3">{b.providerName}</td>
                  <td className="py-3">{b.date} • {b.time}</td>
                  <td className="py-3 font-bold">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-bold text-[#252525]">
                  {c.id}: {c.subject}
                </p>
                <p className="text-xs text-[#252525]/65 mt-0.5">
                  Customer: {c.customerName} • Against: {c.providerName} • {c.date}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F5F5F5] text-xs font-bold">
                  {c.status}
                </span>
                {c.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    onClick={() => resolveComplaint(c.id)}
                    className="px-4 py-1.5 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'categories' && (
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <form onSubmit={handleAddCategory} className="flex gap-3 max-w-md">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name (e.g. Pest Control)"
              className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E5] text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {categories.map((c) => (
              <div key={c.id} className="p-3.5 rounded-2xl bg-white border border-[#E5E5E5] text-xs font-bold">
                {c.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
