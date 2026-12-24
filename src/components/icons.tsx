import type { JSX } from "@solidjs/web";
import {
  Activity as ActivityNode,
  Bluetooth as BluetoothNode,
  BluetoothOff as BluetoothOffNode,
  Check as CheckNode,
  ChevronDown as ChevronDownNode,
  ChevronLeft as ChevronLeftNode,
  ChevronRight as ChevronRightNode,
  CircleCheck as CircleCheckNode,
  CircleQuestionMark as CircleQuestionMarkNode,
  Copy as CopyNode,
  Download as DownloadNode,
  Ellipsis as EllipsisNode,
  ExternalLink as ExternalLinkNode,
  FileUp as FileUpNode,
  Flame as FlameNode,
  type IconNode,
  List as ListNode,
  ListOrdered as ListOrderedNode,
  LoaderCircle as LoaderCircleNode,
  MapPin as MapPinNode,
  Minus as MinusNode,
  Moon as MoonNode,
  Pause as PauseNode,
  Pencil as PencilNode,
  Play as PlayNode,
  Plus as PlusNode,
  Power as PowerNode,
  RotateCcwClock as RotateCcwClockNode,
  RotateCcw as RotateCcwNode,
  Save as SaveNode,
  Share2 as Share2Node,
  SlidersHorizontal as SlidersHorizontalNode,
  Square as SquareNode,
  Sun as SunNode,
  Thermometer as ThermometerNode,
  Timer as TimerNode,
  Trash as TrashNode,
  TriangleAlert as TriangleAlertNode,
  Upload as UploadNode,
  Wind as WindNode,
  X as XNode,
  Zap as ZapNode,
} from "lucide";
import { For } from "solid-js";

/**
 * The lucide icons of the app as Solid components. lucide-solid only supports Solid 1, so the icons
 * come from `lucide` as data (elements with their attributes) and are drawn here, with the same
 * defaults as lucide-solid: 24 × 24, stroke 2, `currentColor`, decorative (`aria-hidden`).
 */
export type IconProps = {
  class?: string;
  "stroke-width"?: number | string;
};

export type IconComponent = (props: IconProps) => JSX.Element;

type Attributes = Record<string, string | number>;

const Element = (props: { tag: string; attrs: Attributes }) => {
  switch (props.tag) {
    case "path":
      return <path {...props.attrs} />;
    case "circle":
      return <circle {...props.attrs} />;
    case "rect":
      return <rect {...props.attrs} />;
    case "line":
      return <line {...props.attrs} />;
    case "polyline":
      return <polyline {...props.attrs} />;
    case "polygon":
      return <polygon {...props.attrs} />;
    default:
      return <ellipse {...props.attrs} />;
  }
};

const icon =
  (node: IconNode, name: string): IconComponent =>
  (props) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={props["stroke-width"] ?? 2}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class={["lucide", `lucide-${name}`, props.class]}
    >
      <For each={node}>
        {([tag, attrs]) => <Element tag={tag} attrs={attrs as Attributes} />}
      </For>
    </svg>
  );

export const Activity = icon(ActivityNode, "activity");
export const Bluetooth = icon(BluetoothNode, "bluetooth");
export const BluetoothOff = icon(BluetoothOffNode, "bluetooth-off");
export const Check = icon(CheckNode, "check");
export const ChevronDown = icon(ChevronDownNode, "chevron-down");
export const ChevronLeft = icon(ChevronLeftNode, "chevron-left");
export const ChevronRight = icon(ChevronRightNode, "chevron-right");
export const CircleCheck = icon(CircleCheckNode, "circle-check");
export const CircleQuestionMark = icon(
  CircleQuestionMarkNode,
  "circle-question-mark"
);
export const Copy = icon(CopyNode, "copy");
export const Download = icon(DownloadNode, "download");
export const Ellipsis = icon(EllipsisNode, "ellipsis");
export const ExternalLink = icon(ExternalLinkNode, "external-link");
export const FileUp = icon(FileUpNode, "file-up");
export const Flame = icon(FlameNode, "flame");
export const List = icon(ListNode, "list");
export const ListOrdered = icon(ListOrderedNode, "list-ordered");
export const LoaderCircle = icon(LoaderCircleNode, "loader-circle");
export const MapPin = icon(MapPinNode, "map-pin");
export const Minus = icon(MinusNode, "minus");
export const Moon = icon(MoonNode, "moon");
export const Pause = icon(PauseNode, "pause");
export const Pencil = icon(PencilNode, "pencil");
export const Play = icon(PlayNode, "play");
export const Plus = icon(PlusNode, "plus");
export const Power = icon(PowerNode, "power");
export const RotateCcw = icon(RotateCcwNode, "rotate-ccw");
export const RotateCcwClock = icon(RotateCcwClockNode, "rotate-ccw-clock");
export const Save = icon(SaveNode, "save");
export const Share2 = icon(Share2Node, "share-2");
export const SlidersHorizontal = icon(
  SlidersHorizontalNode,
  "sliders-horizontal"
);
export const Square = icon(SquareNode, "square");
export const Sun = icon(SunNode, "sun");
export const Thermometer = icon(ThermometerNode, "thermometer");
export const Timer = icon(TimerNode, "timer");
export const Trash = icon(TrashNode, "trash");
export const TriangleAlert = icon(TriangleAlertNode, "triangle-alert");
export const Upload = icon(UploadNode, "upload");
export const Wind = icon(WindNode, "wind");
export const X = icon(XNode, "x");
export const Zap = icon(ZapNode, "zap");
