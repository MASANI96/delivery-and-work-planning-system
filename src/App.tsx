import { useState } from 'react';
import { Leaf, Menu } from 'lucide-react';
import {
  DEFAULT_STANDARD_SETTINGS,
  INITIAL_CALENDAR_ENTRIES,
  INITIAL_COURSES,
  INITIAL_CUSTOMERS,
  INITIAL_STAFF,
  INITIAL_VISIT_RECORDS,
} from './data/mockData';
import { Customer, PageId, Staff, StandardTimeSettings } from './types';
import { orderCustomersSmart } from './utils/routeLogic';
import { Sidebar } from './components/Sidebar';
import { CalendarView } from './components/CalendarView';
import { RoutePlannerView } from './components/RoutePlannerView';
import { EfficiencyView } from './components/EfficiencyView';
import { SimulationView } from './components/SimulationView';
import { MasterView } from './components/MasterView';

const PAGE_TITLES: Record<PageId, string> = {
  calendar: '月間ルートカレンダー',
  route: '配送ルート作成・マップ',
  efficiency: '作業効率・ばらつき分析',
  simulation: '標準時間・新規顧客試算',
  master: '顧客・スタッフ管理',
};

function getInitialRouteIds(courseId: string, customers: Customer[]): string[] {
  const courseCustomers = customers.filter((c) => c.courseId === courseId);
  return orderCustomersSmart(courseCustomers).map((c) => c.id);
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('calendar');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Stateful mock master data (no backend / GAS HtmlService friendly)
  const [courses] = useState(INITIAL_COURSES);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [staffList, setStaffList] = useState<Staff[]>(INITIAL_STAFF);
  const [calendarEntries] = useState(INITIAL_CALENDAR_ENTRIES);
  const [visitRecords] = useState(INITIAL_VISIT_RECORDS);
  const [settings, setSettings] = useState<StandardTimeSettings>(
    DEFAULT_STANDARD_SETTINGS,
  );

  // Route planner state
  const [selectedDate, setSelectedDate] = useState('2027-01-07');
  const [selectedCourseId, setSelectedCourseId] = useState('makuhari');
  const [selectedStaffId, setSelectedStaffId] = useState('s3');
  const [routeCustomerIds, setRouteCustomerIds] = useState<string[]>(() =>
    getInitialRouteIds('makuhari', INITIAL_CUSTOMERS),
  );

  const handleSelectCourseFromCalendar = (
    date: string,
    courseId: string,
    staffId?: string,
  ) => {
    setSelectedDate(date);
    setSelectedCourseId(courseId);
    const course = courses.find((c) => c.id === courseId);
    setSelectedStaffId(staffId ?? course?.defaultStaffId ?? staffList[0].id);
    setRouteCustomerIds(getInitialRouteIds(courseId, customers));
    setActivePage('route');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    const course = courses.find((c) => c.id === courseId);
    if (course) {
      setSelectedStaffId(course.defaultStaffId);
    }
    setRouteCustomerIds(getInitialRouteIds(courseId, customers));
  };

  const handleSaveCustomer = (customer: Customer) => {
    setCustomers((prev) => {
      const exists = prev.some((c) => c.id === customer.id);
      if (exists) {
        return prev.map((c) => (c.id === customer.id ? customer : c));
      }
      return [customer, ...prev];
    });
  };

  const handleSaveStaff = (staff: Staff) => {
    setStaffList((prev) => {
      const exists = prev.some((s) => s.id === staff.id);
      if (exists) {
        return prev.map((s) => (s.id === staff.id ? staff : s));
      }
      return [...prev, staff];
    });
  };

  return (
    <div className="min-h-screen flex bg-[#F6F8F7] text-[#1A2822]">
      <Sidebar
        activePage={activePage}
        onSelectPage={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0 });
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact mobile top bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-4 bg-white border-b border-[#DCE3DF] px-4 h-[56px]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="メニューを開く"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#1A2822] hover:bg-[#EEF2F0]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <Leaf className="h-4 w-4 text-[#1F6B4A] shrink-0" />
              <span className="text-[15px] font-bold truncate">
                {PAGE_TITLES[activePage]}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activePage === 'calendar' && (
            <CalendarView
              courses={courses}
              staffList={staffList}
              entries={calendarEntries}
              onSelectCourseDate={handleSelectCourseFromCalendar}
            />
          )}

          {activePage === 'route' && (
            <RoutePlannerView
              selectedDate={selectedDate}
              onChangeDate={setSelectedDate}
              selectedCourseId={selectedCourseId}
              onChangeCourse={handleChangeCourse}
              selectedStaffId={selectedStaffId}
              onChangeStaff={setSelectedStaffId}
              courses={courses}
              staffList={staffList}
              customers={customers}
              routeCustomerIds={routeCustomerIds}
              onChangeRouteCustomerIds={setRouteCustomerIds}
              settings={settings}
            />
          )}

          {activePage === 'efficiency' && (
            <EfficiencyView
              customers={customers}
              staffList={staffList}
              records={visitRecords}
              settings={settings}
            />
          )}

          {activePage === 'simulation' && (
            <SimulationView
              courses={courses}
              customers={customers}
              settings={settings}
              onChangeSettings={setSettings}
            />
          )}

          {activePage === 'master' && (
            <MasterView
              courses={courses}
              customers={customers}
              staffList={staffList}
              settings={settings}
              onSaveCustomer={handleSaveCustomer}
              onSaveStaff={handleSaveStaff}
            />
          )}
        </main>
      </div>
    </div>
  );
}
