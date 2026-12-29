import api from './api'
const namespaced = {
    api: Object.assign(api, api),
}

export default namespaced