import { API_URL } from "../../config";
import { FiPlus } from "react-icons/fi";
import StudyPlaceCard from "./StudyPlaceCard";
import { MAX_EXTRA_UNIVERSITIES, emptyStudyPlace } from "../../utils/studyPlaces";

function ProfileInfoTab({
  user,
  profileData,
  setProfileData,
  setDeleteAccountModalOpen,
  handleUpdateProfile,
}) {
  const extraUniversities = profileData.extraUniversities || [];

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
        <label>Avatar</label>

        <div className="profile-avatar-upload">
          <div className="profile-avatar-preview">
            {profileData.avatar ? (
              <img
                src={URL.createObjectURL(profileData.avatar)}
                alt="Avatar preview"
              />
            ) : user?.avatar?.filePath ? (
              <img
                src={`${API_URL}${user.avatar.filePath}`}
                alt="User avatar"
              />
            ) : (
              <span>{user.fullName?.[0] || "S"}</span>
            )}
          </div>

          <label className="file-upload-btn" htmlFor="profile-avatar">
            Choose avatar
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
        <label>Full name</label>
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

        <label>Email</label>
        <input type="email" value={user.email} disabled />

        <div className="study-places">
          <div className="study-places-title">
            <h3>Studies</h3>
            <p>Set your field of study and year separately for each university.</p>
          </div>

          <StudyPlaceCard
            id="study-main"
            badge="Main university"
            placeholder="Start typing, e.g. Politechnika Warszawska"
            place={{
              name: profileData.university,
              fieldOfStudy: profileData.fieldOfStudy,
              specialization: profileData.specialization,
              studyYear: profileData.studyYear,
            }}
            onChange={updateMain}
          />

          {profileData.university &&
            extraUniversities.map((place, index) => (
              <StudyPlaceCard
                key={index}
                id={`study-extra-${index}`}
                badge={`Additional university ${index + 1}`}
                placeholder="Another university you study at"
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
              <FiPlus /> Add another university
              <span className="label-hint">up to {MAX_EXTRA_UNIVERSITIES} more</span>
            </button>
          )}
        </div>

        <button type="submit" className="profile-save-btn">
          Save changes
        </button>
      </form>

      <div className="danger-zone profile-danger-zone">
        <div>
          <h3>Delete account</h3>
          <p>
            This action cannot be undone. Your profile will be removed.
          </p>
        </div>

        <button
          type="button"
          className="delete-account-btn"
          onClick={() => setDeleteAccountModalOpen(true)}
        >
          Delete account
        </button>
      </div>
    </>
  );
}

export default ProfileInfoTab;
