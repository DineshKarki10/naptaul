import {
  ConversionError,
  convertMeasurement,
} from "@/lib/conversion";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must contain valid JSON." },
      { status: 400 },
    );
  }

  try {
    return Response.json(convertMeasurement(body));
  } catch (error) {
    if (error instanceof ConversionError) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: "The conversion could not be completed." },
      { status: 500 },
    );
  }
}
