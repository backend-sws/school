import PayrollController from './PayrollController'
import LeaveTypeController from './LeaveTypeController'
import LeaveRequestController from './LeaveRequestController'
import HolidayController from './HolidayController'
import StaffAttendanceController from './StaffAttendanceController'
import SalaryStructureController from './SalaryStructureController'
import PayrollComponentController from './PayrollComponentController'
import StaffSelfAttendanceController from './StaffSelfAttendanceController'
const HR = {
    PayrollController: Object.assign(PayrollController, PayrollController),
LeaveTypeController: Object.assign(LeaveTypeController, LeaveTypeController),
LeaveRequestController: Object.assign(LeaveRequestController, LeaveRequestController),
HolidayController: Object.assign(HolidayController, HolidayController),
StaffAttendanceController: Object.assign(StaffAttendanceController, StaffAttendanceController),
SalaryStructureController: Object.assign(SalaryStructureController, SalaryStructureController),
PayrollComponentController: Object.assign(PayrollComponentController, PayrollComponentController),
StaffSelfAttendanceController: Object.assign(StaffSelfAttendanceController, StaffSelfAttendanceController),
}

export default HR