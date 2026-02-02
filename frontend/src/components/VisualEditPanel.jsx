import React, { useState } from "react";

export default function VisualEditPanel({
  previewZoom = 1,
  visualEditEnabled,
  visualHoverRect,
  visualHoverMeta,
  visualSelectedRect,
  visualSelectedMeta,
  popupRef,
  popupStyle,
  showTextControls,
  handlePopupMouseDown,
  visualTextValue,
  setVisualTextValue,
  handleVisualTextApply,
  postPreviewMessage,
  visualFontSizeValue,
  setVisualFontSizeValue,
  handleVisualFontSizeApply,
  visualFontWeightValue,
  setVisualFontWeightValue,
  handleVisualFontWeightApply,
  visualLineHeightValue,
  setVisualLineHeightValue,
  handleVisualLineHeightApply,
  visualTextAlignValue,
  setVisualTextAlignValue,
  applyStyleValue,
  visualColorValue,
  setVisualColorValue,
  handleVisualColorApply,
  visualBackgroundValue,
  setVisualBackgroundValue,
  handleVisualBackgroundApply,
  visualWidthValue,
  setVisualWidthValue,
  handleVisualWidthApply,
  visualHeightValue,
  setVisualHeightValue,
  handleVisualHeightApply,
  visualBorderRadiusValue,
  setVisualBorderRadiusValue,
  handleVisualBorderRadiusApply,
  visualBorderWidthValue,
  setVisualBorderWidthValue,
  handleVisualBorderWidthApply,
  visualBorderColorValue,
  setVisualBorderColorValue,
  handleVisualBorderColorApply,
  visualPaddingTopValue,
  setVisualPaddingTopValue,
  handleVisualPaddingTopApply,
  visualPaddingRightValue,
  setVisualPaddingRightValue,
  handleVisualPaddingRightApply,
  visualPaddingBottomValue,
  setVisualPaddingBottomValue,
  handleVisualPaddingBottomApply,
  visualPaddingLeftValue,
  setVisualPaddingLeftValue,
  handleVisualPaddingLeftApply,
  visualMarginTopValue,
  setVisualMarginTopValue,
  handleVisualMarginTopApply,
  visualMarginRightValue,
  setVisualMarginRightValue,
  handleVisualMarginRightApply,
  visualMarginBottomValue,
  setVisualMarginBottomValue,
  handleVisualMarginBottomApply,
  visualMarginLeftValue,
  setVisualMarginLeftValue,
  handleVisualMarginLeftApply,
}) {
  return (
    <>
      {visualEditEnabled && (
        <div className="absolute inset-0 pointer-events-none">
          {visualHoverRect && (
            <div
              className="absolute border border-dashed border-blue-400/70 bg-blue-400/10"
              style={{
                left: visualHoverRect.x,
                top: visualHoverRect.y,
                width: visualHoverRect.width,
                height: visualHoverRect.height,
              }}
            >
              {visualHoverMeta?.tag && (
                <span className="absolute -top-5 left-0 lowercase px-3 rounded text-xs bg-blue-500 text-white">
                  {visualHoverMeta.tag}
                </span>
              )}
            </div>
          )}
          {visualSelectedRect && (
            <div
              className="absolute border-2 border-emerald-400/80 bg-emerald-400/10"
              style={{
                left: visualSelectedRect.x,
                top: visualSelectedRect.y,
                width: visualSelectedRect.width,
                height: visualSelectedRect.height,
              }}
            >
              <span className="absolute -top-5 left-0 lowercase px-3 rounded text-xs bg-emerald-500">
                {visualSelectedMeta?.tag}
              </span>
            </div>
          )}
        </div>
      )}

      {visualEditEnabled && visualSelectedMeta && (
        <div
    ref={popupRef}
          className="absolute bg-zinc-900 text-zinc-100 border border-zinc-700 rounded-lg  w-[320px]   pointer-events-auto"
          style={{
            ...popupStyle,
            transform: popupStyle?.transform
              ? `${popupStyle.transform} scale(${1 / (previewZoom || 1)})`
              : `scale(${1 / (previewZoom || 1)})`,
            transformOrigin: "top left",
          }}       >
            
         <div
            onMouseDown={handlePopupMouseDown}
            className="flex items-center justify-between text-sm px-4 py-1 bg-zinc-800 rounded-t-lg lowercase  text-zinc-200 cursor-move select-none"
          >
            <span>{visualSelectedMeta.tag}</span>
            <span className="text-[10px] text-zinc-300">drag</span>
          </div>
        <div
      
        >
         
          <div className=" space-y-2 max-h-[40vh] mx-2 mb-2 p-4 scrollbar-custom overflow-y-auto">
            {showTextControls && (
              <>

                <div>
                  <label className="text-[11px] text-zinc-400">Text</label>
                  <input
                    value={visualTextValue}
                    onChange={(e) => {
                      const newText = e.target.value;
                      setVisualTextValue(newText);
                      postPreviewMessage?.("devplex:visual/update", { text: newText });
                    }}
                    className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Font Size
                    </label>
                    <select
                      value={visualFontSizeValue}
                      onChange={(e) => {
                        setVisualFontSizeValue(e.target.value);
                        applyStyleValue?.("fontSize", `${e.target.value}px`, { unitType: "raw" });
                      }}
                      className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                    >
                      <option value="">auto</option>
                      <option value="10">10 px</option>
                      <option value="12">12 px</option>
                      <option value="14">14 px</option>
                      <option value="16">16 px</option>
                      <option value="18">18 px</option>
                      <option value="20">20 px</option>
                      <option value="24">24 px</option>
                      <option value="28">28 px</option>
                      <option value="32">32 px</option>
                      <option value="36">36 px</option>
                      <option value="40">40 px</option>
                      <option value="48">48 px</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Font Weight
                    </label>
                    <select
                      value={visualFontWeightValue}
                      onChange={(e) => {
                        setVisualFontWeightValue(e.target.value);
                        applyStyleValue?.("fontWeight", e.target.value, { unitType: "raw" });
                      }}
                      className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                    >
                      <option value="">auto</option>
                      <option value="100">100</option>
                      <option value="200">200</option>
                      <option value="300">300</option>
                      <option value="400">400</option>
                      <option value="500">500</option>
                      <option value="600">600</option>
                      <option value="700">700</option>
                      <option value="800">800</option>
                      <option value="900">900</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Line Height
                    </label>
                    <input
                      value={visualLineHeightValue}
                      onChange={(e) => {
                        setVisualLineHeightValue(e.target.value);
                        applyStyleValue?.("lineHeight", e.target.value, { unitType: "raw" });
                      }}
                      className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400">
                      Text Align
                    </label>
                    <select
                      value={visualTextAlignValue}
                      onChange={(e) => {
                        setVisualTextAlignValue(e.target.value);
                        applyStyleValue("textAlign", e.target.value, {
                          unitType: "raw",
                        });
                      }}
                      className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                    >
                      <option value="">auto</option>
                      <option value="left">left</option>
                      <option value="center">center</option>
                      <option value="right">right</option>
                      <option value="justify">justify</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400">Text Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={visualColorValue?.startsWith("#") ? visualColorValue : "#000000"}
                      onChange={(e) => {
                        const hexColor = e.target.value;
                        setVisualColorValue(hexColor);
                        applyStyleValue?.("color", hexColor, { unitType: "raw" });
                      }}
                      className="w-10 h-8 p-0 border border-zinc-700 rounded cursor-pointer flex-shrink-0"
                    />
                    <input
                      value={visualColorValue || ""}
                      onChange={(e) => {
                        setVisualColorValue(e.target.value);
                        if (/^#/.test(e.target.value)) {
                          applyStyleValue?.("color", e.target.value, { unitType: "raw" });
                        }
                      }}
                      placeholder="#000000"
                      className="flex-1 bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                    />
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="text-[11px] text-zinc-400">Background</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={visualBackgroundValue?.startsWith("#") ? visualBackgroundValue : "#000000"}
                  onChange={(e) => {
                    const hexColor = e.target.value;
                    setVisualBackgroundValue(hexColor);
                    applyStyleValue?.("backgroundColor", hexColor, { unitType: "raw" });
                  }}
                  className="w-10 h-8 p-0 border border-zinc-700 rounded cursor-pointer flex-shrink-0"
                />
                <input
                  value={visualBackgroundValue || ""}
                  onChange={(e) => {
                    setVisualBackgroundValue(e.target.value);
                    if (/^#/.test(e.target.value)) {
                      applyStyleValue?.("backgroundColor", e.target.value, { unitType: "raw" });
                    }
                  }}
                  placeholder="#000000"
                  className="flex-1 bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-400">Width</label>
                <div className="mt-1 flex gap-2 items-center">
                  <input
                    value={visualWidthValue}
                    onChange={(e) => {
                      setVisualWidthValue(e.target.value);
                      applyStyleValue?.("width", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                  <span className="text-[11px] text-zinc-400 flex-shrink-0 w-6">px</span>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">Height</label>
                <div className="mt-1 flex gap-2 items-center">
                  <input
                    value={visualHeightValue}
                    onChange={(e) => {
                      setVisualHeightValue(e.target.value);
                      applyStyleValue?.("height", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                  <span className="text-[11px] text-zinc-400 flex-shrink-0 w-6">px</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-400">
                  Border Radius
                </label>
                <select
                  value={visualBorderRadiusValue}
                  onChange={(e) => {
                    setVisualBorderRadiusValue(e.target.value);
                    applyStyleValue?.("borderRadius", `${e.target.value}px`, { unitType: "raw" });
                  }}
                  className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                >
                  <option value="">auto</option>
                  <option value="0">0 px</option>
                  <option value="2">2 px</option>
                  <option value="4">4 px</option>
                  <option value="6">6 px</option>
                  <option value="8">8 px</option>
                  <option value="10">10 px</option>
                  <option value="12">12 px</option>
                  <option value="16">16 px</option>
                  <option value="20">20 px</option>
                  <option value="24">24 px</option>
                  <option value="9999">Full</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">Border Width</label>
                <select
                  value={visualBorderWidthValue}
                  onChange={(e) => {
                    setVisualBorderWidthValue(e.target.value);
                    applyStyleValue?.("borderWidth", `${e.target.value}px`, { unitType: "raw" });
                  }}
                  className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                >
                  <option value="">auto</option>
                  <option value="0">0 px</option>
                  <option value="1">1 px</option>
                  <option value="2">2 px</option>
                  <option value="3">3 px</option>
                  <option value="4">4 px</option>
                  <option value="5">5 px</option>
                  <option value="6">6 px</option>
                  <option value="8">8 px</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-[11px] text-zinc-400">Border Color</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={visualBorderColorValue?.startsWith("#") ? visualBorderColorValue : "#000000"}
                    onChange={(e) => {
                      const hexColor = e.target.value;
                      setVisualBorderColorValue(hexColor);
                      applyStyleValue?.("borderColor", hexColor, { unitType: "raw" });
                    }}
                    className="w-10 h-8 p-0 border border-zinc-700 rounded cursor-pointer flex-shrink-0"
                  />
                  <input
                    value={visualBorderColorValue || ""}
                    onChange={(e) => {
                      setVisualBorderColorValue(e.target.value);
                      if (/^#/.test(e.target.value)) {
                        applyStyleValue?.("borderColor", e.target.value, { unitType: "raw" });
                      }
                    }}
                    placeholder="#000000"
                    className="flex-1 bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400 flex items-center justify-between">
                <span>Padding (px)</span>
              </div>
              <div className="mt-1 grid grid-cols-4 gap-2 text-[11px]">
                <div>
                  <div className="text-zinc-400">Top</div>
                  <input
                    value={visualPaddingTopValue}
                    onChange={(e) => {
                      setVisualPaddingTopValue(e.target.value);
                      applyStyleValue?.("paddingTop", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div>
                  <div className="text-zinc-400">Right</div>
                  <input
                    value={visualPaddingRightValue}
                    onChange={(e) => {
                      setVisualPaddingRightValue(e.target.value);
                      applyStyleValue?.("paddingRight", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div>
                  <div className="text-zinc-400">Bottom</div>
                  <input
                    value={visualPaddingBottomValue}
                    onChange={(e) => {
                      setVisualPaddingBottomValue(e.target.value);
                      applyStyleValue?.("paddingBottom", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div>
                  <div className="text-zinc-400">Left</div>
                  <input
                    value={visualPaddingLeftValue}
                    onChange={(e) => {
                      setVisualPaddingLeftValue(e.target.value);
                      applyStyleValue?.("paddingLeft", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">
                <span>Margin (px)</span>
              </div>
              <div className="mt-1 grid grid-cols-4 gap-2 text-[11px]">
                <div>
                  <div className="text-zinc-400">Top</div>
                  <input
                    value={visualMarginTopValue}
                    onChange={(e) => {
                      setVisualMarginTopValue(e.target.value);
                      applyStyleValue?.("marginTop", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div>
                  <div className="text-zinc-400">Right</div>
                  <input
                    value={visualMarginRightValue}
                    onChange={(e) => {
                      setVisualMarginRightValue(e.target.value);
                      applyStyleValue?.("marginRight", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div>
                  <div className="text-zinc-400">Bottom</div>
                  <input
                    value={visualMarginBottomValue}
                    onChange={(e) => {
                      setVisualMarginBottomValue(e.target.value);
                      applyStyleValue?.("marginBottom", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
                <div>
                  <div className="text-zinc-400">Left</div>
                  <input
                    value={visualMarginLeftValue}
                    onChange={(e) => {
                      setVisualMarginLeftValue(e.target.value);
                      applyStyleValue?.("marginLeft", `${e.target.value}px`, { unitType: "raw" });
                    }}
                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      )}
    </>
  );
}
