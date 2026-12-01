import { API_URL } from "../../config";
import UniversityPicker from "../UniversityPicker";

function ProfileInfoTab({
  user,
  profileData,
  setProfileData,
  setDeleteAccountModalOpen,
  handleUpdateProfile,
}) {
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

        <label>University</label>
        <UniversityPicker
          className="uni-picker--form"
          placeholder="Start typing, e.g. Politechnika Warszawska"
          value={profileData.university}
          onChange={(university) => setProfileData({ ...profileData, university })}
        />

        <label>Field of study</label>
        <input
          type="text"
          placeholder="Example: Computer Science"
          value={profileData.fieldOfStudy}
          onChange={(event) =>
            setProfileData({
              ...profileData,
              fieldOfStudy: event.target.value,
            })
          }
        />

        <label>Specialization</label>
        <input
          type="text"
          placeholder="Example: Artificial Intelligence"
          value={profileData.specialization}
          onChange={(event) =>
            setProfileData({
              ...profileData,
              specialization: event.target.value,
            })
          }
        />

        <label>Study year</label>

        <div className="study-year-options">
          {[
            { value: "1", label: "1st year" },
            { value: "2", label: "2nd year" },
            { value: "3", label: "3rd year" },
            { value: "4", label: "4th year" },
            { value: "5", label: "5th year" },
            { value: "6", label: "6th year" },
          ].map((year) => (
            <button
              key={year.value}
              type="button"
              className={
                profileData.studyYear === year.value
                  ? "study-year-option active"
                  : "study-year-option"
              }
              onClick={() =>
                setProfileData({
                  ...profileData,
                  studyYear: year.value,
                })
              }
            >
              {year.label}
            </button>
          ))}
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
