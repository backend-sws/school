import FeeStructureController from './FeeStructureController'
import ApplicationController from './ApplicationController'
import OnlineApplicationController from './OnlineApplicationController'
import AdmissionSettingsController from './AdmissionSettingsController'
import StudentVerificationController from './StudentVerificationController'
import PromotionController from './PromotionController'
import ReadmissionController from './ReadmissionController'
const Admission = {
    FeeStructureController: Object.assign(FeeStructureController, FeeStructureController),
ApplicationController: Object.assign(ApplicationController, ApplicationController),
OnlineApplicationController: Object.assign(OnlineApplicationController, OnlineApplicationController),
AdmissionSettingsController: Object.assign(AdmissionSettingsController, AdmissionSettingsController),
StudentVerificationController: Object.assign(StudentVerificationController, StudentVerificationController),
PromotionController: Object.assign(PromotionController, PromotionController),
ReadmissionController: Object.assign(ReadmissionController, ReadmissionController),
}

export default Admission