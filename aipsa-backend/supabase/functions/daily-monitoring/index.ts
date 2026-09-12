import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const adminMonitoringUrl =
  Deno.env.get("AIPSA_ADMIN_MONITORING_URL");

const monitoringInternalSecret =
  Deno.env.get("MONITORING_INTERNAL_SECRET");

export default {
  fetch: withSupabase(
    { auth: ["publishable", "secret"] },
    async () => {

      if (
        !adminMonitoringUrl ||
        !monitoringInternalSecret
      ) {
        console.error(
          "Daily monitoring configuration is incomplete.",
        );

        return Response.json(
          {
            error:
              "Daily monitoring configuration is incomplete.",
          },
          { status: 500 },
        );
      }

      try {

        const response =
          await fetch(
            adminMonitoringUrl,
            {
              method: "POST",
              headers: {
                authorization:
                  `Bearer ${monitoringInternalSecret}`,
                "content-type":
                  "application/json",
              },
            },
          );

        if (!response.ok) {

          const body =
            await response.text();

          console.error(
            "Admin monitoring run failed:",
            response.status,
            body,
          );

          return Response.json(
            {
              error:
                "Admin monitoring run failed.",
            },
            { status: 502 },
          );
        }

        return Response.json({
          status: "completed",
        });

      } catch (error) {

        console.error(
          "Daily monitoring request failed:",
          error,
        );

        return Response.json(
          {
            error:
              "Daily monitoring request failed.",
          },
          { status: 502 },
        );
      }
    },
  ),
};
