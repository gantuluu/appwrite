export default async ({ req, res, log }) => {

  const VERIFY_TOKEN = "my_verify_token";

  // =====================================
  // WEBHOOK VERIFICATION
  // =====================================

  if (req.method === "GET") {

    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (
      mode === "subscribe" &&
      token === VERIFY_TOKEN
    ) {
      return res.send(
        challenge,
        200,
        {
          "Content-Type": "text/plain"
        }
      );
    }

    return res.json(
      {
        success: false,
        message: "Verification failed"
      },
      403
    );
  }

  // =====================================
  // RECEIVE MESSAGE
  // =====================================

  if (req.method === "POST") {

    try {

      const body =
        typeof req.body === "string"
          ? JSON.parse(req.body)
          : req.body;

      const change =
        body?.entry?.[0]
            ?.changes?.[0];

      const value =
        change?.value;

      const contact =
        value?.contacts?.[0];

      const message =
        value?.messages?.[0];

      if (!message) {

        return res.json({
          success: true,
          message: "No message"
        });
      }

      const sender =
        contact?.wa_id || "";

      const name =
        contact?.profile?.name || "";

      const text =
        message?.text?.body || "";

      const messageId =
        message?.id || "";

      const timestamp =
        message?.timestamp || "";

      log("=================================");
      log("WHATSAPP MESSAGE");
      log("=================================");
      log(`Sender    : ${sender}`);
      log(`Name      : ${name}`);
      log(`Message   : ${text}`);
      log(`MessageID : ${messageId}`);
      log(`Timestamp : ${timestamp}`);
      log("=================================");

      return res.json({
        success: true,
        message: "Webhook received"
      });

    } catch (error) {

      log(error);

      return res.json({
        success: false,
        error: error.message
      });
    }
  }

  return res.json({
    success: false,
    message: "Method not allowed"
  });
};
