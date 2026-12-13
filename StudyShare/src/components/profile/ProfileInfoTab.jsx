import { API_URL } from "../../config";
import { FiPlus } from "react-icons/fi";
import StudyPlaceCard from "./StudyPlaceCard";
import { ADMIN_UNIVERSITY, MAX_EXTRA_UNIVERSITIES, emptyStudyPlace } from "../../utils/studyPlaces";

const ADMIN_OPTIONS = [ADMIN_UNIVERSITY];
import { useT } from "../../i18n/useLanguage";

const BIO_MAX_LENGTH = 300;

function ProfileInfoTab({
  user,
  profileData,
  setProfileData,
  setDeleteAccountModalOpen,
  handleUpdateProfile,
}) {
  const t = useT();
  const extraUniversities = profileData.extraUniversities || [];
  const isAdmin = user?.role === "admin";
  const extraOptions = isAdmin ? ADMIN_OPTIONS : undefined;

  const updateMain = ({ name, ...details }) =>
    setProfileData({
      ...profileData,
      ...details,
      ...(name !== undefined ? { university: name } : {}),
    });

  const updateExtra = (index, changes) =>
    setProfileData({
      ...profileData,
      extraUniversities: extraUniversities.map((place, i) => (i === index ? { ...place, ...changes } : place)),
    });

  const removeExtra = (index) =>
    setProfileData({
      ...profileData,
      extraUniversities: extraUniversities.filter((_, i) => i !== index),
    });

  return (
    <>
      <form className="profile-form" onSubmit={handleUpdateProfile}>
        <label>{t("profile.avatar")}</label>

        <div className="profile-avatar-upload">
          <div className="profile-avatar-preview">
            {profileData.avatar ? (
              <img
                src={URL.createObjectURL(profileData.avatar)}
                alt={t("profile.avatarPreview")}
              />
            ) : user?.avatar?.filePath ? (
              <img
                src={`${API_URL}${user.avatar.filePath}`}
                alt={t("common.userAvatar")}
              />
            ) : (
              <span>{user.fullName?.[0] || "S"}</span>
            )}
          </div>

          <label className="file-upload-btn" htmlFor="profile-avatar">
            {t("profile.chooseAvatar")}
          </label>

          <input
            id="profile-avatar"
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={(event) =>
              setProfileData({
                ...profileData,
                avatar: event.target.files[0],
              })
            }
          />
        </div>
        <label>{t("profile.fullName")}</label>
        <input
          type="text"
          value={profileData.fullName}
          onChange={(event) =>
            setProfileData({
              ...profileData,
              fullName: event.target.value,
            })
          }
        />

        <label>{t("profile.email")}</label>
        <input type="email" value={user.email} disabled />

        <label htmlFor="profile-bio">{t("profile.aboutMe")}</label>
        <div className="profile-bio-field">
          <textarea
            id="profile-bio"
            rows={4}
            maxLength={BIO_MAX_LENGTH}
            placeholder={t("profile.aboutPlaceholder")}
            value={profileData.bio}
            onChange={(event) =>
              setProfileData({
                ...profileData,
                bio: event.target.value,
              })
            }
          />
          <span className={profileData.bio.length >= BIO_MAX_LENGTH ? "limit" : ""}>
            {profileData.bio.length}/{BIO_MAX_LENGTH}
          </span>
        </div>

        <div className="study-places">
          <div className="study-places-title">
            <h3>{isAdmin ? t("profile.teachingTitle") : t("profile.studies")}</h3>
            <p>{isAdmin ? t("profile.teachingHint") : t("profile.studiesHint")}</p>
          </div>

          <StudyPlaceCard
            id="study-main"
            badge={t("profile.mainUniversity")}
            placeholder={t("profile.mainPlaceholder")}
            extraOptions={extraOptions}
            isAdmin={isAdmin}
            place={{
              name: profileData.university,
              fieldOfStudy: profileData.fieldOfStudy,
              specialization: profileData.specialization,
              studyLevel: profileData.studyLevel,
              studyYear: profileData.studyYear,
              studySemester: profileData.studySemester,
              studyDuration: profileData.studyDuration,
              professorYears: profileData.professorYears,
            }}
            onChange={updateMain}
          />

          {profileData.university &&
            extraUniversities.map((place, index) => (
              <StudyPlaceCard
                key={index}
                id={`study-extra-${index}`}
                badge={t("profile.additionalUniversity", { n: index + 1 })}
                placeholder={t("profile.additionalPlaceholder")}
                extraOptions={extraOptions}
                isAdmin={isAdmin}
                place={place}
                onChange={(changes) => updateExtra(index, changes)}
                onRemove={() => removeExtra(index)}
              />
            ))}

          {profileData.university && extraUniversities.length < MAX_EXTRA_UNIVERSITIES && (
            <button
              type="button"
              className="add-university-btn"
              onClick={() =>
                setProfileData({ ...profileData, extraUniversities: [...extraUniversities, emptyStudyPlace()] })
              }
            >
              <FiPlus /> {t("profile.addUniversity")}
              <span className="label-hint">{t("profile.addUniversityHint", { n: MAX_EXTRA_UNIVERSITIES - extraUniversities.length })}</span>
            </button>
          )}
        </div>

        <button type="submit" className="profile-save-btn">
          {t("common.saveChanges")}
        </button>
      </form>

      <div className="danger-zone profile-danger-zone">
        <div>
          <h3>{t("profile.deleteAccount")}</h3>
          <p>{t("profile.deleteWarning")}</p>
        </div>

        <button
          type="button"
          className="delete-account-btn"
          onClick={() => setDeleteAccountModalOpen(true)}
        >
          {t("profile.deleteAccount")}
        </button>
      </div>
    </>
  );
}

export default ProfileInfoTab;
