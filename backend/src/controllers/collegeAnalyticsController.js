import collegeAnalyticsService from "../services/collegeAnalyticsService.js";

export const getPlacements = async (req, res) => {
  try {
    const placements = await collegeAnalyticsService.getPlacements(req.user.collegeId);
    res.json({ success: true, data: { placements } });
  } catch (error) {
    console.error("getPlacements error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOffPlatformPlacement = async (req, res) => {
  try {
    const placement = await collegeAnalyticsService.createOffPlatformPlacement(req.user.id, req.user.collegeId, req.body);
    res.status(201).json({ success: true, data: { placement } });
  } catch (error) {
    console.error("createOffPlatformPlacement error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOffPlatformPlacement = async (req, res) => {
  try {
    const { id } = req.params;
    await collegeAnalyticsService.deleteOffPlatformPlacement(req.user.id, req.user.collegeId, parseInt(id));
    res.json({ success: true, message: "Placement deleted successfully" });
  } catch (error) {
    console.error("deleteOffPlatformPlacement error:", error);
    if (error.message === "Unauthorized" || error.message === "Placement not found") {
      return res.status(403).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAnalyticsOverview = async (req, res) => {
  try {
    const overview = await collegeAnalyticsService.getOverview(req.user.collegeId);
    res.json({ success: true, data: overview });
  } catch (error) {
    console.error("getAnalyticsOverview error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAssessmentMonitoring = async (req, res) => {
  try {
    const monitoring = await collegeAnalyticsService.getAssessmentMonitoring(req.user.collegeId);
    res.json({ success: true, data: monitoring });
  } catch (error) {
    console.error("getAssessmentMonitoring error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRecruiterActivity = async (req, res) => {
  try {
    const activity = await collegeAnalyticsService.getRecruiterActivity(req.user.collegeId);
    res.json({ success: true, data: { activity } });
  } catch (error) {
    console.error("getRecruiterActivity error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
