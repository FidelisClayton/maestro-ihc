const status = document.documentElement.dataset
status.reactGrabStatus = "loading"
void import("react-grab")
  .then(({ getGlobalApi }) => {
    getGlobalApi()?.setToolbarState({ defaultAction: "comment" })
    status.reactGrabStatus = "ready"
  })
  .catch((error) => {
    status.reactGrabStatus = "unavailable"
    status.reactGrabError = String(error)
  })
export {}
