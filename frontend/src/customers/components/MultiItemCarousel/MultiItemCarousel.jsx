import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import CarouselItem from "./CarouselItem";
import { topMeels } from "../../../Data/topMeels";
import { prefersReducedMotion } from "../../../theme/motion";

const responsive = [
  { breakpoint: 1280, settings: { slidesToShow: 6 } },
  { breakpoint: 1024, settings: { slidesToShow: 5 } },
  { breakpoint: 900, settings: { slidesToShow: 4 } },
  { breakpoint: 600, settings: { slidesToShow: 3 } },
  { breakpoint: 480, settings: { slidesToShow: 2 } },
];

/**
 * Top-meals carousel.
 *
 * Converted from a class component, and the `.map` now supplies keys (it
 * previously rendered every slide without one).
 *
 * Autoplay is disabled under `prefers-reduced-motion` — the skill is explicit
 * that auto-playing motion must become user-initiated, not merely slower.
 */
const MultipleItemsCarousel = () => {
  const reduced = prefersReducedMotion();

  const settings = {
    dots: false,
    infinite: true,
    speed: reduced ? 0 : 500,
    slidesToShow: 6,
    slidesToScroll: 1,
    autoplay: !reduced,
    autoplaySpeed: 2600,
    pauseOnHover: true,
    arrows: false,
    swipeToSlide: true,
    responsive,
  };

  return (
    <Slider {...settings}>
      {topMeels.map((item, i) => (
        <CarouselItem key={item.title ?? i} image={item.image} title={item.title} />
      ))}
    </Slider>
  );
};

export default MultipleItemsCarousel;
