from flask import Flask, render_template, request
from bedrock import BedrockClient
from prompt import PROMPT_TEMPLATE

app = Flask(__name__)

bedrock = BedrockClient()


@app.route("/", methods=["GET", "POST"])
def home():

    if request.method == "POST":

        prompt = PROMPT_TEMPLATE.format(
            ticket_id="SR-LOCAL",
            subject=request.form["subject"],
            description=request.form["description"],
            priority=request.form["priority"],
            ticket_type="Service Request",
            company="Tata Play OTT Infrastructure",
            service="EC2"
        )

        response = bedrock.generate_change_request(prompt)

        return f"<pre>{response}</pre>"

    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True)
