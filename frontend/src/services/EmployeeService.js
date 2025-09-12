/// Gigboard 
import api from "./api";

const ApplicationService = {
 
  apply(payload) {
    return api.post(`/application`, payload);
  },

  getMyApplications() {
    return api.get(`/application/my`);
  },

  getAllApplications() {
    return api.get(`/application`);
  },

  updateStatus(appId, updates) {
    return api.put(`/application/${appId}/status`, updates);
  }
};

export default ApplicationService;





