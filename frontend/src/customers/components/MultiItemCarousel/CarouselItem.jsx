import React from "react";
import { SmartImage } from "../../../components/ui";

/* Previously imported `topMeels` without ever using it. */
const CarouselItem = ({ image, title }) => (
  <div className="carousel-item">
    <SmartImage
      src={image}
      alt={title}
      width={96}
      height={96}
      rounded="var(--radius-pill)"
    />
    <span className="carousel-item__label">{title}</span>
  </div>
);

export default CarouselItem;
