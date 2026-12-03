import React, { useEffect } from "react";
import { Alert, Collapse } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { AlertBannerProps } from "@/types/alerts";

const severityStyles: Record<string, object> = {
  success: {
    backgroundColor: "var(--mui-palette-info-light, #e5f6fd)",
    color: "var(--mui-palette-info-dark, #014361)",
    "& .MuiAlert-icon": {
      color: "var(--mui-palette-info-main, #0288d1)",
    },
  },
  info: {
    backgroundColor: "#f5f5f5",
    color: "#333",
    "& .MuiAlert-icon": {
      color: "#757575",
    },
  },
};

const AlertBanner: React.FC<AlertBannerProps> = ({
  alertData,
  openStates,
  onClose,
}) => {
  if (!alertData || alertData.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        pointerEvents: "none",
        maxWidth: "100vw",
        boxSizing: "border-box",
      }}
    >
      {alertData.map(
        (alert, index) =>
          openStates[index] !== false && (
            <Collapse key={index} in={openStates[index] === true}>
              <Alert
                severity={alert.severity || "warning"}
                onClose={() => onClose(index)}
                sx={{
                  mb: 2,
                  pointerEvents: "auto",
                  maxWidth: "100%",
                  boxSizing: "border-box",
                  "& .MuiAlert-message": {
                    fontSize: "12px",
                  },
                  "& .MuiAlert-action": {
                    padding: "4px 0 0 4px",
                  },
                  "& .MuiSvgIcon-root": {
                    width: "0.8em",
                    height: "0.8em",
                  },
                }}
              >
                {alert.text}
                {alert.url && (
                  <>
                    {" "}
                    <a
                      href={alert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "inherit",
                        textDecoration: "underline",
                        fontWeight: 600,
                        marginLeft: "4px",
                      }}
                    >
                      {alert.link_text || "More info"}
                      {/* inline style (not sx) so it wins over the Alert's own
                          ".MuiSvgIcon-root" size rule; vertical-align nudges it down
                          to sit on the same line as the surrounding text */}
                      <OpenInNewIcon
                        style={{
                          width: "0.5em",
                          height: "0.5em",
                          verticalAlign: "-2px",
                          marginLeft: "2px",
                        }}
                      />
                    </a>
                  </>
                )}
              </Alert>
            </Collapse>
          ),
      )}
    </div>
  );
};

export default AlertBanner;
