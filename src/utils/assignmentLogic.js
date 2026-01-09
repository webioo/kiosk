import { departments } from '../data/initialOfficers';

// Auto-assign complaints to officers based on department and workload
export const assignToOfficer = (department, officers, complaints) => {
  console.log('🔄 Auto-assigning complaint to department:', department);

  // Find officers in the specified department
  const deptOfficers = officers.filter(o => o.department === department);

  console.log(`👥 Found ${deptOfficers.length} officers in ${department} department`);

  if (deptOfficers.length === 0) {
    console.warn(`⚠️ No officers found for ${department}, assigning to first available officer`);
    // No officers in this department - assign to first available officer
    const fallbackOfficer = officers[0];
    if (!fallbackOfficer) return { id: null, name: 'Unassigned', departmentLabel: 'None' };
    
    return {
      id: fallbackOfficer.id,
      name: fallbackOfficer.name,
      departmentLabel: getDepartmentLabel(fallbackOfficer.department, departments)
    };
  }

  // Calculate active complaints for each officer
  const officerWorkload = deptOfficers.map(officer => {
    const activeCount = complaints.filter(
      c => c.assignedOfficer === officer.id && c.status !== 'resolved'
    ).length;

    return {
      ...officer,
      currentActiveComplaints: activeCount
    };
  });

  // Find officer with least workload (load balancing)
  const leastBusy = officerWorkload.reduce((min, officer) =>
    officer.currentActiveComplaints < min.currentActiveComplaints ? officer : min
  );

  console.log(`✅ Assigned to officer: ${leastBusy.name} (${leastBusy.id}) with ${leastBusy.currentActiveComplaints} active complaints`);

  return {
    id: leastBusy.id,
    name: leastBusy.name,
    departmentLabel: getDepartmentLabel(department, departments)
  };
};

// Update officer active complaint counts
export const updateOfficerCounts = (officers, complaints) => {
  return officers.map(officer => ({
    ...officer,
    activeComplaints: complaints.filter(
      c => c.assignedOfficer === officer.id && c.status !== 'resolved'
    ).length
  }));
};

// Get department label from value
export const getDepartmentLabel = (category, departments) => {
  const dept = departments.find(d => d.value === category);
  return dept ? dept.label : 'Unknown Department';
};
