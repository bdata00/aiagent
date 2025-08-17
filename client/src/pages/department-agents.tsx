import { useParams } from 'wouter';
import DepartmentAgents from '@/components/department/department-agents';
import { DEPARTMENTS } from '@/lib/constants';

export default function DepartmentAgentsPage() {
  // Get department ID from URL
  const params = useParams<{ id: string }>();
  const departmentId = params.id;
  
  // Validate department ID exists
  const validDepartment = DEPARTMENTS.some(dept => dept.id === departmentId);
  
  if (!validDepartment) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] p-4">
        <h1 className="text-3xl font-bold text-center">Phòng ban không tồn tại</h1>
        <p className="text-gray-500 mt-2">Phòng ban bạn đang tìm kiếm không tồn tại trong hệ thống.</p>
      </div>
    );
  }
  
  return <DepartmentAgents departmentId={departmentId} />;
}