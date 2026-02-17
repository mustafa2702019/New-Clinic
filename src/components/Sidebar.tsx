import { useState } from 'react';
import { 
  Home, 
  Users, 
  Calendar, 
  TrendingUp, 
  Package,
  Stethoscope,
  Building2,
  Menu
} from 'lucide-react';
import type { ViewType } from '@/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { branches } from '@/hooks/useData';

interface SidebarProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
}

const menuItems = [
  { id: 'dashboard' as ViewType, label: 'الرئيسية', icon: Home },
  { id: 'patients' as ViewType, label: 'المرضى', icon: Users },
  { id: 'appointments' as ViewType, label: 'المواعيد', icon: Calendar },
  { id: 'revenue' as ViewType, label: 'الإيرادات', icon: TrendingUp },
  { id: 'inventory' as ViewType, label: 'المخزون', icon: Package },
  { id: 'branches' as ViewType, label: 'الفروع', icon: Building2 },
];

const branchColors = [
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
];

function SidebarContent({ currentView, onNavigate }: SidebarProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">ابتسامتي</h1>
            <p className="text-xs text-gray-500">نظام إدارة العيادات</p>
          </div>
        </div>
        
        {/* Branch Tags - The 3 branches */}
        <div className="flex flex-wrap gap-1">
          {branches.map((branch, index) => (
            <span key={branch.id} className={`px-2 py-0.5 text-xs rounded-full ${branchColors[index % branchColors.length]}`}>
              {branch.name}
            </span>
          ))}
        </div>
        
        {/* Manager Info - Dr. Ebram */}
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-blue-300 shadow-md flex-shrink-0">
              <img 
                src="/dr-ebram.jpg" 
                alt="د. ابرام عبد لمعى"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center"><svg class="w-8 h-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>';
                }}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">د. ابرام عبد لمعى</p>
              <p className="text-xs text-gray-500">مدير النظام</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-right",
                    isActive 
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md" 
                      : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-gray-500")} />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
          <p className="text-xs text-gray-600 text-center">
            © 2026 ابتسامتي
          </p>
          <p className="text-xs text-gray-500 text-center mt-1">
            جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed right-0 top-0 h-screen w-64 bg-white border-l border-gray-200 shadow-lg z-50">
        <SidebarContent currentView={currentView} onNavigate={onNavigate} />
      </aside>

      {/* Mobile Header with Menu Button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-800">ابتسامتي</span>
            <p className="text-xs text-gray-500">د. ابرام عبد لمعى</p>
          </div>
        </div>
        
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 p-0">
            <SidebarContent 
              currentView={currentView} 
              onNavigate={(view) => {
                onNavigate(view);
                setOpen(false);
              }} 
            />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
