// Each icon is its own file, not inlined, so the browser caches the few a page uses.
// Always decorative: the label beside it carries the meaning.
import clsx from "clsx";
import americanFootball from "./american-football.svg";
import athlete from "./athlete.svg";
import badge from "./badge.svg";
import buffaloWings from "./buffalo-wings.svg";
import calendar from "./calendar.svg";
import championRing from "./champion-ring.svg";
import cleat from "./cleat.svg";
import coach from "./coach.svg";
import fansMegaphone from "./fans-megaphone.svg";
import fans from "./fans.svg";
import fieldGoal from "./field-goal.svg";
import field from "./field.svg";
import gameClock from "./game-clock.svg";
import glove from "./glove.svg";
import goalpost from "./goalpost.svg";
import helmet from "./helmet.svg";
import jersey from "./jersey.svg";
import kickoff from "./kickoff.svg";
import medal from "./medal.svg";
import mvp from "./mvp.svg";
import nachos from "./nachos.svg";
import passing from "./passing.svg";
import refereeWhistle from "./referee-whistle.svg";
import referee from "./referee.svg";
import scoreboard from "./scoreboard.svg";
import stadium from "./stadium.svg";
import strategy from "./strategy.svg";
import ticket from "./ticket.svg";
import touchdown from "./touchdown.svg";
import trophy from "./trophy.svg";

export const ICONS = {
  "american-football": americanFootball,
  athlete,
  badge,
  "buffalo-wings": buffaloWings,
  calendar,
  "champion-ring": championRing,
  cleat,
  coach,
  "fans-megaphone": fansMegaphone,
  fans,
  "field-goal": fieldGoal,
  field,
  "game-clock": gameClock,
  glove,
  goalpost,
  helmet,
  jersey,
  kickoff,
  medal,
  mvp,
  nachos,
  passing,
  "referee-whistle": refereeWhistle,
  referee,
  scoreboard,
  stadium,
  strategy,
  ticket,
  touchdown,
  trophy,
};

const CampIcon = ({ name, size = 64, className, style, ...rest }) => (
  <img
    src={ICONS[name]}
    alt=""
    aria-hidden="true"
    width={size}
    height={size}
    draggable="false"
    className={clsx("sticker", className)}
    style={{ width: size, height: size, ...style }}
    {...rest}
  />
);

export default CampIcon;
