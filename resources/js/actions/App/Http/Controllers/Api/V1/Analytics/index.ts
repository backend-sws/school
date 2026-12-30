import TeacherDashboardController from './TeacherDashboardController'
import DashboardAnalyticsController from './DashboardAnalyticsController'
import AdmissionAnalyticsController from './AdmissionAnalyticsController'
import AnalyticsController from './AnalyticsController'
const Analytics = {
    TeacherDashboardController: Object.assign(TeacherDashboardController, TeacherDashboardController),
DashboardAnalyticsController: Object.assign(DashboardAnalyticsController, DashboardAnalyticsController),
AdmissionAnalyticsController: Object.assign(AdmissionAnalyticsController, AdmissionAnalyticsController),
AnalyticsController: Object.assign(AnalyticsController, AnalyticsController),
}

export default Analytics