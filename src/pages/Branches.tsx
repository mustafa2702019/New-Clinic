import { useState, useMemo } from 'react';
import { 
  Building2, 
  Users, 
  DollarSign, 
  Package,
  Calendar,
  TrendingUp,
  TrendingDown,
  User,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePatients, useAppointments, useInventory, useTransactions, branches, formatCurrency, formatDate } from '@/hooks/useData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Branches() {
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const { patients } = usePatients();
  const { appointments } = useAppointments();
  const { inventory } = useInventory();
  const { transactions } = useTransactions();

  // Get branch stats
  const getBranchStats = (branchName: string) => {
    const branchPatients = patients.filter(p => p.branch === branchName);
    const branchAppointments = appointments.filter(a => a.branch === branchName);
    const branchInventory = inventory.filter(i => i.branch === branchName);
    const branchTransactions = transactions.filter(t => t.branch === branchName);

    const income = branchTransactions
      .filter(t => t.type === 'كشف' || t.type === 'علاج')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = branchTransactions
      .filter(t => t.type === 'مصروف')
      .reduce((sum, t) => sum + t.amount, 0);

    const profit = income - expenses;

    const lowStockItems = branchInventory.filter(i => i.quantity <= i.minThreshold);
    const criticalItems = branchInventory.filter(i => i.quantity <= 5);

    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = branchAppointments.filter(a => a.date === today);
    const pendingAppointments = branchAppointments.filter(a => a.status === 'pending');
    const confirmedAppointments = branchAppointments.filter(a => a.status === 'confirmed');

    const pendingPayments = branchPatients
      .filter(p => p.pendingPayment > 0)
      .reduce((sum, p) => sum + p.pendingPayment, 0);

    return {
      patients: branchPatients,
      patientsCount: branchPatients.length,
      appointments: branchAppointments,
      appointmentsCount: branchAppointments.length,
      inventory: branchInventory,
      inventoryCount: branchInventory.length,
      income,
      expenses,
      profit,
      lowStockItems,
      criticalItems,
      todayAppointments,
      pendingAppointments,
      confirmedAppointments,
      pendingPayments,
    };
  };

  // All branches combined stats
  const allStats = useMemo(() => {
    if (selectedBranch === 'all') {
      return {
        patientsCount: patients.length,
        appointmentsCount: appointments.length,
        inventoryCount: inventory.length,
        income: transactions.filter(t => t.type === 'كشف' || t.type === 'علاج').reduce((sum, t) => sum + t.amount, 0),
        expenses: transactions.filter(t => t.type === 'مصروف').reduce((sum, t) => sum + t.amount, 0),
        lowStockItems: inventory.filter(i => i.quantity <= i.minThreshold),
        criticalItems: inventory.filter(i => i.quantity <= 5),
        todayAppointments: appointments.filter(a => a.date === new Date().toISOString().split('T')[0]),
        pendingAppointments: appointments.filter(a => a.status === 'pending'),
        confirmedAppointments: appointments.filter(a => a.status === 'confirmed'),
        pendingPayments: patients.filter(p => p.pendingPayment > 0).reduce((sum, p) => sum + p.pendingPayment, 0),
      };
    }
    return getBranchStats(selectedBranch);
  }, [selectedBranch, patients, appointments, inventory, transactions]);

  // Chart data for branch comparison
  const branchComparisonData = useMemo(() => {
    return branches.map(branch => {
      const stats = getBranchStats(branch.name);
      return {
        name: branch.name,
        patients: stats.patientsCount,
        income: stats.income,
        appointments: stats.appointmentsCount,
      };
    });
  }, [patients, appointments, transactions]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 pt-20 lg:pt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">الفروع</h1>
          <p className="text-gray-500 mt-1">نظرة شاملة على أداء جميع الفروع</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedBranch === 'all' ? 'default' : 'outline'}
            onClick={() => setSelectedBranch('all')}
            className={selectedBranch === 'all' ? 'bg-blue-500' : ''}
          >
            جميع الفروع
          </Button>
          {branches.map(branch => (
            <Button
              key={branch.id}
              variant={selectedBranch === branch.name ? 'default' : 'outline'}
              onClick={() => setSelectedBranch(branch.name)}
              className={selectedBranch === branch.name ? 'bg-blue-500' : ''}
            >
              {branch.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">المرضى</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{allStats.patientsCount}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-xl">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">الإيرادات</p>
                <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(allStats.income)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-xl">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">المواعيد</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{allStats.appointmentsCount}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {allStats.todayAppointments?.length || 0} اليوم
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-xl">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">المخزون</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{allStats.inventoryCount}</p>
                {(allStats.criticalItems?.length || 0) > 0 && (
                  <p className="text-xs text-red-500 mt-1">
                    {allStats.criticalItems?.length} حرج
                  </p>
                )}
              </div>
              <div className="bg-orange-100 p-3 rounded-xl">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-md border-r-4 border-r-green-500">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-sm text-gray-500">صافي الربح</p>
                <p className={`text-2xl font-bold ${(allStats.income - allStats.expenses) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(allStats.income - allStats.expenses)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md border-r-4 border-r-red-500">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-sm text-gray-500">المصروفات</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(allStats.expenses)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md border-r-4 border-r-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-sm text-gray-500">المبالغ المعلقة</p>
                <p className="text-2xl font-bold text-yellow-600">{formatCurrency(allStats.pendingPayments || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts & Details */}
      {selectedBranch === 'all' ? (
        <>
          {/* Branch Comparison Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">مقارنة الإيرادات حسب الفرع</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={branchComparisonData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" stroke="#888" fontSize={12} />
                      <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => `${v} ج`} />
                      <Tooltip formatter={(value: number) => [formatCurrency(value), 'الإيرادات']} />
                      <Bar dataKey="income" fill="#22c55e" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">مقارنة عدد المرضى حسب الفرع</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={branchComparisonData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" stroke="#888" fontSize={12} />
                      <YAxis stroke="#888" fontSize={12} />
                      <Tooltip formatter={(value: number) => [value, 'عدد المرضى']} />
                      <Bar dataKey="patients" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* All Branches Details */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-500" />
                تفاصيل الفروع
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {branches.map((branch) => {
                  const stats = getBranchStats(branch.name);
                  return (
                    <div key={branch.id} className="border rounded-xl p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">{branch.name}</h3>
                          <p className="text-xs text-gray-500">{branch.address}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">المرضى:</span>
                          <span className="font-medium">{stats.patientsCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">الإيرادات:</span>
                          <span className="font-medium text-green-600">{formatCurrency(stats.income)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">الربح:</span>
                          <span className={`font-medium ${stats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(stats.profit)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">المواعيد:</span>
                          <span className="font-medium">{stats.appointmentsCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">المخزون:</span>
                          <span className="font-medium">{stats.inventoryCount}</span>
                          {stats.criticalItems.length > 0 && (
                            <Badge className="bg-red-500 text-xs">{stats.criticalItems.length} حرج</Badge>
                          )}
                        </div>
                      </div>

                      <Button 
                        variant="outline" 
                        className="w-full mt-4"
                        onClick={() => setSelectedBranch(branch.name)}
                      >
                        عرض التفاصيل
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        /* Single Branch Detailed View */
        <Tabs defaultValue="patients" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="patients">المرضى</TabsTrigger>
            <TabsTrigger value="appointments">المواعيد</TabsTrigger>
            <TabsTrigger value="inventory">المخزون</TabsTrigger>
            <TabsTrigger value="revenue">الإيرادات</TabsTrigger>
          </TabsList>

          <TabsContent value="patients" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  مرضى الفرع - {selectedBranch}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBranch !== 'all' && (() => {
                  const stats = getBranchStats(selectedBranch);
                  return stats.patients.length > 0 ? (
                    <div className="space-y-3">
                      {stats.patients.map((patient) => (
                        <div key={patient.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{patient.name}</p>
                              <p className="text-sm text-gray-500">{patient.phone}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="text-sm text-gray-500">الطبيب: {patient.doctor}</p>
                            <p className="text-sm">
                              المتبقي: <span className={patient.pendingPayment > 0 ? 'text-red-600' : 'text-green-600'}>
                                {formatCurrency(patient.pendingPayment)}
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">لا يوجد مرضى في هذا الفرع</p>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-500" />
                  مواعيد الفرع - {selectedBranch}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBranch !== 'all' && (() => {
                  const stats = getBranchStats(selectedBranch);
                  return stats.appointments.length > 0 ? (
                    <div className="space-y-3">
                      {stats.appointments.slice(0, 10).map((apt) => (
                        <div key={apt.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(apt.status)}
                            <div>
                              <p className="font-medium text-gray-800">{apt.patientName}</p>
                              <p className="text-sm text-gray-500">{apt.doctor}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <Badge 
                              variant={apt.status === 'confirmed' ? 'default' : 'secondary'}
                              className={apt.status === 'confirmed' ? 'bg-green-500' : apt.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'}
                            >
                              {apt.status === 'confirmed' ? 'مؤكد' : apt.status === 'pending' ? 'معلق' : 'ملغي'}
                            </Badge>
                            <p className="text-sm text-gray-500 mt-1">{apt.date} - {apt.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">لا توجد مواعيد في هذا الفرع</p>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5 text-orange-500" />
                  مخزون الفرع - {selectedBranch}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBranch !== 'all' && (() => {
                  const stats = getBranchStats(selectedBranch);
                  return stats.inventory.length > 0 ? (
                    <div className="space-y-3">
                      {stats.inventory.map((item) => (
                        <div key={item.id} className={`flex items-center justify-between p-4 rounded-xl ${
                          item.quantity <= 5 ? 'bg-red-50' : 
                          item.quantity <= item.minThreshold ? 'bg-yellow-50' : 
                          'bg-gray-50'
                        }`}>
                          <div className="flex items-center gap-3">
                            <Package className={`w-5 h-5 ${
                              item.quantity <= 5 ? 'text-red-500' : 
                              item.quantity <= item.minThreshold ? 'text-yellow-500' : 
                              'text-gray-500'
                            }`} />
                            <div>
                              <p className="font-medium text-gray-800">{item.name}</p>
                              <p className="text-sm text-gray-500">{item.category}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className={`font-medium ${
                              item.quantity <= 5 ? 'text-red-600' : 
                              item.quantity <= item.minThreshold ? 'text-yellow-600' : 
                              'text-green-600'
                            }`}>
                              {item.quantity} {item.unit}
                            </p>
                            <p className="text-xs text-gray-500">الحد الأدنى: {item.minThreshold}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">لا يوجد مواد في مخزون هذا الفرع</p>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-500" />
                  إيرادات الفرع - {selectedBranch}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBranch !== 'all' && (() => {
                  const stats = getBranchStats(selectedBranch);
                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <div className="bg-green-50 p-4 rounded-xl text-center">
                          <p className="text-sm text-gray-500">إجمالي الإيرادات</p>
                          <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.income)}</p>
                        </div>
                        <div className="bg-red-50 p-4 rounded-xl text-center">
                          <p className="text-sm text-gray-500">المصروفات</p>
                          <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.expenses)}</p>
                        </div>
                        <div className={`p-4 rounded-xl text-center ${stats.profit >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
                          <p className="text-sm text-gray-500">صافي الربح</p>
                          <p className={`text-2xl font-bold ${stats.profit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                            {formatCurrency(stats.profit)}
                          </p>
                        </div>
                      </div>
                    </>
                  );
                })()}

                {/* Recent transactions for this branch */}
                <h4 className="font-medium text-gray-700 mb-3">آخر المعاملات</h4>
                {transactions.filter(t => t.branch === selectedBranch).length > 0 ? (
                  <div className="space-y-2">
                    {transactions
                      .filter(t => t.branch === selectedBranch)
                      .slice(0, 10)
                      .map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-800">{t.patientName}</p>
                            <p className="text-sm text-gray-500">{t.type} - {formatDate(t.date)}</p>
                          </div>
                          <p className={`font-medium ${t.type === 'مصروف' ? 'text-red-600' : 'text-green-600'}`}>
                            {t.type === 'مصروف' ? '-' : '+'}{formatCurrency(t.amount)}
                          </p>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-4">لا توجد معاملات</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
