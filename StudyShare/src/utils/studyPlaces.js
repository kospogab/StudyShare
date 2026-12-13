export const MAX_EXTRA_UNIVERSITIES = 2;

export const ADMIN_UNIVERSITY = { id: "admin-hogwarts", name: "Hogwarts", city: "Scotland", students: 0 };

export const emptyStudyPlace = (name = "") => ({
  name,
  fieldOfStudy: "",
  specialization: "",
  studyLevel: "",
  studyYear: "",
  studySemester: "",
  studyDuration: "",
  professorYears: 0,
});

export const placeName = (place) => (typeof place === "string" ? place : place?.name || "");

export const normalizeStudyPlaces = (places) =>
  (places || []).map((place) =>
    typeof place === "string" ? emptyStudyPlace(place) : { ...emptyStudyPlace(), ...place },
  );
