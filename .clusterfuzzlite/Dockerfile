FROM gcr.io/oss-fuzz-base/base-builder-javascript
RUN apt-get update && apt-get install -y make autoconf automake libtool
COPY . $SRC/diva-sovereign-core
WORKDIR $SRC/diva-sovereign-core
COPY .clusterfuzzlite/build.sh $SRC/
