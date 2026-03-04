from flask import Flask, request, jsonify
from flask_cors import CORS
import util

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

util.load_saved_artifacts()


@app.route('/get_location_names')
def get_location_names():
    return jsonify({'locations': util.get_location_names()})


@app.route('/predict_home_price', methods=['GET', 'POST', 'OPTIONS'])
def predict_home_price():
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response

    try:
        if request.is_json:
            data = request.get_json()
            total_sqft = float(data['total_sqft'])
            location = data['location']
            bhk = int(data['bhk'])
            bath = int(data['bath'])
        else:
            total_sqft = float(request.form['total_sqft'])
            location = request.form['location']
            bhk = int(request.form['bhk'])
            bath = int(request.form['bath'])

        print(f"Predicting: location={location}, sqft={total_sqft}, bhk={bhk}, bath={bath}")
        price = util.get_estimated_price(location, total_sqft, bath, bhk)
        print(f"Predicted price: {price}")

        response = jsonify({'estimated_price': price})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response

    except Exception as e:
        print("Error during prediction:", e)
        response = jsonify({'error': str(e)})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 500


if __name__ == "__main__":
    print("Starting Python Flask server for home price prediction...")
    app.run(debug=True)