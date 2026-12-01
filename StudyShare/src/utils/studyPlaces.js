export const MAX_EXTRA_UNIVERSITIES = 2;

export const emptyStudyPlace = (name = "") => ({
  name,
  fieldOfStudy: "",
  specialization: "",
  studyYear: "",
});

export const placeName = (place) => (typeof place === "string" ? place : place?.name || "");

export const normalizeStudyPlaces = (places) =>
  (places || []).map((place) =>
    typeof place === "string" ? emptyStudyPlace(place) : { ...emptyStudyPlace(), ...place },
  );
