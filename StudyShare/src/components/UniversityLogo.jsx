import { useState } from "react";
import { API_URL } from "../config";
import { abbreviate } from "../data/universityAbbreviations";
import { photoCreditText } from "../utils/text";

const isLightImage = (image) => {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, 32, 32);
    const { data } = context.getImageData(0, 0, 32, 32);

    let visible = 0;
    let brightness = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 60) continue;
      visible++;
      brightness += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    const transparent = data.length / 4 - visible;
    return visible > 0 && transparent > data.length / 40 && brightness / visible > 225;
  } catch {
    return false;
  }
};

function UniversityLogo({ university, size = "large" }) {
  const [failedLogo, setFailedLogo] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState(false);
  const [light, setLight] = useState(false);

  const showLogo = Boolean(university.logo) && !failedLogo;
  const showPhoto = !showLogo && Boolean(university.photo) && !failedPhoto;

  const classes = [
    "university-badge",
    `university-badge--${size}`,
    showLogo ? "has-logo" : "",
    showLogo && light ? "is-light" : "",
    showPhoto ? "has-photo" : "",
  ].join(" ");

  if (showLogo) {
    return (
      <span className={classes}>
        <img
          src={`${API_URL}${university.logo}`}
          alt=""
          loading="lazy"
          crossOrigin="anonymous"
          onLoad={(event) => setLight(isLightImage(event.currentTarget))}
          onError={() => setFailedLogo(true)}
        />
      </span>
    );
  }

  if (showPhoto) {
    return (
      <span className={classes} title={photoCreditText(university.photoCredit)}>
        <img
          src={`${API_URL}${university.photo}`}
          alt={university.name}
          loading="lazy"
          onError={() => setFailedPhoto(true)}
        />
      </span>
    );
  }

  return <span className={classes}>{abbreviate(university.name)}</span>;
}

export default UniversityLogo;
