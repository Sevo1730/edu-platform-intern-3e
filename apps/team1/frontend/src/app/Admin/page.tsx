'use client';

// import { User } from "lucide-react";
import AdminPageSkeleton from "./_Components/AdminPageSkeleton";
import Header from "./_Components/Header";
import Stats from "./_Components/Stats";
import UserDetails from "./_Components/Userdetail";
import UserList from "./_Components/Userlists";
import { adminUserContractCount } from "./adminUserContractCount";
import {
  contractFilterOptions,
  type ContractFilterId,
} from "./contractFilters";
import {
  contractTypeFilterOptions,
  userMatchesContractType,
  type ContractTypeFilterValue,
} from "./contractTypeFilter";
import type { AdminListUser } from "./adminUserTypes";
import { matchesDateInRange } from "./dateRangeFilter";
import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  FileText,
  FileSignature,
} from 'lucide-react';



// Function to generate avatar initials from name
const getInitials = (name: string): string => {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0][0] + (parts[0][1] || '')).toUpperCase();
};

export default function AdminPage() {
  const [activeContractFilter, setActiveContractFilter] =
    useState<ContractFilterId>('all');
  const [contractTypeFilter, setContractTypeFilter] =
    useState<ContractTypeFilterValue>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [latestContractDateFrom, setLatestContractDateFrom] = useState('');
  const [latestContractDateTo, setLatestContractDateTo] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminListUser[]>([]);
  const [statsData, setStatsData] = useState<{
    totalUsers?: number;
    totalCreatedContracts?: number;
    totalSignedContracts?: number;
    error?: string;
  } | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadingStats(true);
      setLoadingUsers(true);
      try {
        const [statsRes, usersRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/admin/users'),
        ]);
        const statsJson = await statsRes.json();
        const usersJson = await usersRes.json();
        if (cancelled) return;
        setStatsData(statsJson);
        if (usersRes.ok && Array.isArray(usersJson.users)) {
          setUsers(usersJson.users);
        } else {
          setUsers([]);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Admin fetch error', err);
          setStatsData(null);
          setUsers([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingStats(false);
          setLoadingUsers(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const matchesSearch =
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesContract =
          activeContractFilter === 'all' ||
          adminUserContractCount(
            user,
            contractTypeFilter,
            activeContractFilter,
          ) > 0;
        const matchesContractType = userMatchesContractType(
          user,
          contractTypeFilter,
        );
        const latestDateForFilter =
          contractTypeFilter === 'all'
            ? user.latestContractDate
            : (user.contractLatestDateByKind?.[contractTypeFilter] ?? '');
        const matchesLatestContractDate = matchesDateInRange(
          latestDateForFilter,
          latestContractDateFrom,
          latestContractDateTo,
        );
        return (
          matchesSearch &&
          matchesContract &&
          matchesContractType &&
          matchesLatestContractDate
        );
      }),
    [
      users,
      searchTerm,
      activeContractFilter,
      contractTypeFilter,
      latestContractDateFrom,
      latestContractDateTo,
    ],
  );

  useEffect(() => {
    if (!selectedUserId) return;
    if (!filteredUsers.some((u) => u.id === selectedUserId)) {
      setSelectedUserId(null);
    }
  }, [selectedUserId, filteredUsers]);

  const isLoadingAdmin = loadingStats || loadingUsers;

  const stats = statsData
  ? [
      {
        label: 'Нийт хэрэглэгч',
        value: statsData.totalUsers,
        icon: Users,
        color: 'bg-gray-200 text-black',
      },
      {
        label: 'Нийт гэрээ',
        value: statsData.totalCreatedContracts,
        icon: FileText,
        color: 'bg-gray-200 text-blue-600',
      },
      {
        label: 'Батлагдсан гэрээ',
        value: statsData.totalSignedContracts,
        icon: FileSignature,
        color: 'bg-gray-200 text-emerald-600',
      },
    ]
  : [];

  return (
    // <div className="min-h-screen bg-gray-50">
    //   {/* Header */}
    //   <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-50">
    //     <div className="flex items-center justify-between px-8 py-4">
    //       <h1 className="text-3xl font-bold text-gray-900">Админ самбар</h1>
    //       <div className="flex items-center gap-4">
    //         <button className="p-2 hover:bg-gray-100 rounded-lg transition">
    //           <MoreVertical size={20} className="text-gray-600" />
    //         </button>
    //       </div>
    //     </div>
    //   </header>

    //   {/* Main Content */}
    //   <main className="w-full">
    //     <div className="max-w-full mx-auto px-8 py-8">
    //       {/* Statistics Cards */}
    //       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    //         {stats.map((stat) => {
    //           const Icon = stat.icon;
    //           return (
    //             <div
    //               key={stat.label}
    //               className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
    //             >
    //               <div className="flex items-center justify-between">
    //                 <div>
    //                   <p className="text-gray-600 text-sm mb-2">{stat.label}</p>
    //                   <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
    //                 </div>
    //                 <div className={`${stat.color} p-3 rounded-lg`}>
    //                   <Icon size={24} className="text-white" />
    //                 </div>
    //               </div>
    //             </div>
    //           );
    //         })}
    //       </div>

    //       {/* Users Section with Details Panel */}
    //       <div className="flex gap-8">
    //         {/* Left: Users List */}
    //         <div className="flex-1">
    //           {/* Header */}
    //           <div>
    //             {/* Search and Filters */}
    //             <div className="flex gap-4 mb-6">
    //               {/* Search Bar */}
    //               <div className="relative flex-1">
    //                 <Search
    //                   size={20}
    //                   className="absolute left-3 top-3 text-gray-400"
    //                 />
    //                 <input
    //                   type="text"
    //                   placeholder="Хэрэглэгч хайх..."
    //                   value={searchTerm}
    //                   onChange={(e) => setSearchTerm(e.target.value)}
    //                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    //                 />
    //               </div>

    //               {/* Filter Buttons */}
    //               <div className="flex gap-2 flex-wrap">
    //                 {filters.map((filter) => (
    //                   <button
    //                     key={filter}
    //                     onClick={() => setActiveFilter(filter)}
    //                     className={`px-4 py-2 rounded-3xl font-medium transition ${
    //                       activeFilter === filter
    //                         ? 'bg-blue-500 text-white'
    //                         : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    //                     }`}
    //                   >
    //                     {filter}
    //                   </button>
    //                 ))}
    //               </div>
    //             </div>
    //           </div>

    //           {/* User List */}
    //           <div className="space-y-3">
    //           {filteredUsers.map((user) => (
    //             <div
    //               key={user.id}
    //               onClick={() => setSelectedUserId(selectedUserId === user.id ? null : user.id)}
    //               className={`p-4 transition cursor-pointer flex items-center justify-between rounded-lg border-2 ${
    //                 selectedUserId === user.id
    //                   ? 'bg-blue-50 border-blue-500 shadow-md'
    //                   : 'bg-white border-gray-200 hover:bg-gray-50'
    //               }`}
    //             >
    //               <div className="flex items-center gap-4 flex-1">
    //                 {/* Avatar */}
    //                 <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
    //                   <span className="text-white font-bold text-sm">
    //                     {getInitials(user.name)}
    //                   </span>
    //                 </div>

    //                 {/* User Info */}
    //                 <div className="flex-1">
    //                   <h3 className="font-semibold text-gray-900">
    //                     {user.name}
    //                   </h3>
    //                   <p className="text-sm text-gray-500">{user.email}</p>
    //                 </div>

    //                 {/* Plan Badge */}
    //                 <div className="flex items-center gap-3">
    //                   <div
    //                     className={`px-3 py-1 rounded-full text-sm font-medium ${
    //                       user.plan === 'Про'
    //                         ? 'bg-purple-100 text-purple-700'
    //                         : user.plan === 'Байгууллага'
    //                           ? 'bg-orange-100 text-orange-700'
    //                           : 'bg-gray-100 text-gray-700'
    //                     }`}
    //                   >
    //                     {user.plan}
    //                   </div>

    //                   {/* Amount */}
    //                   <div className="text-right min-w-[60px] flex items-center justify-end gap-1">
    //                     <FileTextIcon size={14}/>
    //                     <p className="font-semibold text-gray-900">
    //                       {user.amount}
    //                     </p>
    //                   </div>

    //                   {/* Last Active */}
    //                   <div className="text-right min-w-[120px]">
    //                     <p className="text-sm text-gray-500">{user.lastActive}</p>
    //                   </div>
    //                 </div>
    //               </div>

    //               {/* Action Button */}
    //               <button className="p-2 hover:bg-gray-200 rounded-lg ml-4">
    //                 <ChevronRight size={20} className="text-gray-400" />
    //               </button>
    //             </div>
    //           ))}
    //           </div>
    //         </div>

    //         {/* Right: Details Panel */}
    //         {selectedUserId && (
    //           <div className="w-96 bg-white rounded-lg shadow-lg p-6 sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
    //             {(() => {
    //               const selectedUser = users.find((u) => u.id === selectedUserId);
    //               return selectedUser ? (
    //                 <div>
    //                   {/* Close Button */}
    //                   <button
    //                     onClick={() => setSelectedUserId(null)}
    //                     className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition"
    //                   >
    //                     <X size={20} className="text-gray-600" />
    //                   </button>

    //                   {/* Avatar */}
    //                   <div className="flex items-center justify-center mb-6">
    //                     <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
    //                       <span className="text-white font-bold text-2xl">
    //                         {getInitials(selectedUser.name)}
    //                       </span>
    //                     </div>
    //                   </div>

    //                   {/* Name */}
    //                   <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
    //                     {selectedUser.name}
    //                   </h2>

    //                   {/* Email */}
    //                   <p className="text-gray-600 text-center mb-6">{selectedUser.email}</p>
    //                      <div
    //                         className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
    //                           selectedUser.plan === 'Про'
    //                             ? 'bg-purple-100 text-purple-700'
    //                             : selectedUser.plan === 'Байгууллага'
    //                               ? 'bg-orange-100 text-orange-700'
    //                               : 'bg-gray-100 text-gray-700'
    //                         }`}
    //                       >
    //                         {selectedUser.plan}
    //                       </div>
    //                   {/* Info Sections */}
    //                   <div className="space-y-6">
    //                     {/* Plan */}
    //                     {/* <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Төлөвлөгөө</p>
    //                       <div
    //                         className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
    //                           selectedUser.plan === 'Про'
    //                             ? 'bg-purple-100 text-purple-700'
    //                             : selectedUser.plan === 'Байгууллага'
    //                               ? 'bg-orange-100 text-orange-700'
    //                               : 'bg-gray-100 text-gray-700'
    //                         }`}
    //                       >
    //                         {selectedUser.plan}
    //                       </div>
    //                     </div> */}

    //                     {/* Amount */}
    //                     <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Хэмжээ</p>
    //                       <p className="text-3xl font-bold text-gray-900">{selectedUser.amount}</p>
    //                     </div>

    //                     {/* Last Active */}
    //                     <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Сүүлийн идэвхтэй байсан</p>
    //                       <p className="text-gray-900">{selectedUser.lastActive}</p>
    //                     </div>

    //                     {/* Created Contracts */}
    //                     <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Үүсгэсэн гэрээний тоо</p>
    //                       <p className="text-3xl font-bold text-blue-600">{selectedUser.createdContracts}</p>
    //                     </div>

    //                     {/* Signed Contracts */}
    //                     <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Зурсан гэрээний тоо</p>
    //                       <p className="text-3xl font-bold text-green-600">{selectedUser.signedContracts}</p>
    //                     </div>

    //                     {/* Registration Date */}
    //                     <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Бүртгүүлсэн огноо</p>
    //                       <p className="text-gray-900">{new Date(selectedUser.registrationDate).toLocaleDateString('mn-MN')}</p>
    //                     </div>

    //                     {/* Verification Status */}
    //                     <div className="border-t border-gray-200 pt-6">
    //                       <p className="text-gray-600 text-sm font-medium mb-2">Баталгаажсан</p>
    //                       <div className="flex items-center gap-2">
    //                         {selectedUser.isVerified ? (
    //                           <>
    //                             <div className="w-3 h-3 bg-green-500 rounded-full"></div>
    //                             <span className="text-green-600 font-medium">Баталгаажсан</span>
    //                           </>
    //                         ) : (
    //                           <>
    //                             <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
    //                             <span className="text-gray-500 font-medium">Баталгаажаагүй</span>
    //                           </>
    //                         )}
    //                       </div>
    //                     </div>

    //                     {/* Action Buttons */}
    //                     <div className="border-t border-gray-200 pt-6 space-y-3">
    //                       <button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition">
    //                         Засах
    //                       </button>
    //                       <button className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-medium py-2 rounded-lg transition">
    //                         Хязгаарлах
    //                       </button>
    //                     </div>
    //                   </div>
    //                 </div>
    //               ) : null;
    //             })()}
    //           </div>
    //         )}
    //       </div>
    //     </div>
    //   </main>
    // </div>
    <>  
      <Header/>
      <main className="w-full scroll-pt-28">
        <div className="mx-auto max-w-full px-4 pb-8 pt-8 sm:px-8 sm:pt-10">
          {isLoadingAdmin ? (
            <AdminPageSkeleton />
          ) : (
            <>
              <Stats stats={stats} />

              <div className="flex gap-8">
                <UserList
                  filteredUsers={filteredUsers}
                  contractFilterOptions={contractFilterOptions}
                  activeContractFilter={activeContractFilter}
                  setActiveContractFilter={setActiveContractFilter}
                  contractTypeFilterOptions={contractTypeFilterOptions}
                  contractTypeFilter={contractTypeFilter}
                  setContractTypeFilter={setContractTypeFilter}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  latestContractDateFrom={latestContractDateFrom}
                  setLatestContractDateFrom={setLatestContractDateFrom}
                  latestContractDateTo={latestContractDateTo}
                  setLatestContractDateTo={setLatestContractDateTo}
                  selectedUserId={selectedUserId}
                  setSelectedUserId={setSelectedUserId}
                  getInitials={getInitials}
                />
                {selectedUserId ? (
                  <UserDetails
                    user={users.find((u) => u.id === selectedUserId)}
                    contractTypeFilter={contractTypeFilter}
                    setSelectedUserId={setSelectedUserId}
                    getInitials={getInitials}
                  />
                ) : null}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  
  );
}
